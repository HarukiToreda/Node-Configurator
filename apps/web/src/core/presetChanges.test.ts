import { create } from "@bufbuild/protobuf";
import { ConfigEditor, type ConfigEditorIo } from "@core/kmp/configEditor.ts";
import { Emitter } from "@core/kmp/emitter.ts";
import { Protobuf } from "@core/protobuf.ts";
import { Result } from "better-result";
import { describe, expect, it, vi } from "vitest";
import { applyPreset, getPresetChanges, presetCatalog } from "./presets.ts";

function fixture() {
  const config = new Emitter<Protobuf.Config.Config>();
  const module = new Emitter<Protobuf.ModuleConfig.ModuleConfig>();
  const channel = new Emitter<Protobuf.Channel.Channel>();
  const commit = vi.fn(
    async (_messages: readonly Protobuf.Admin.AdminMessage[]) =>
      Result.ok(undefined),
  );
  const io: ConfigEditorIo = {
    onConfig: (fn) => config.subscribe(fn),
    onModuleConfig: (fn) => module.subscribe(fn),
    onChannel: (fn) => channel.subscribe(fn),
    onDisconnect: () => () => {},
    commit,
    send: async () => Result.ok(undefined),
  };
  const editor = new ConfigEditor(io);
  for (const payloadVariant of [
    {
      case: "device",
      value: create(Protobuf.Config.Config_DeviceConfigSchema, {
        role: 1,
        tzdef: "keep timezone",
        buzzerGpio: 99,
      }),
    },
    {
      case: "display",
      value: create(Protobuf.Config.Config_DisplayConfigSchema, {
        screenOnSecs: 987,
      }),
    },
    {
      case: "position",
      value: create(Protobuf.Config.Config_PositionConfigSchema, {
        gpsUpdateInterval: 987,
        rxGpio: 88,
      }),
    },
    {
      case: "bluetooth",
      value: create(Protobuf.Config.Config_BluetoothConfigSchema, {
        enabled: false,
        fixedPin: 987654,
      }),
    },
    {
      case: "power",
      value: create(Protobuf.Config.Config_PowerConfigSchema, {
        adcMultiplierOverride: 5.5,
      }),
    },
    {
      case: "lora",
      value: create(Protobuf.Config.Config_LoRaConfigSchema, {
        region: 3,
        ignoreIncoming: [123, 456],
        txPower: 12,
      }),
    },
    {
      case: "security",
      value: create(Protobuf.Config.Config_SecurityConfigSchema, {
        publicKey: new Uint8Array([11]),
        privateKey: new Uint8Array([22]),
      }),
    },
  ] as const)
    config.dispatch(create(Protobuf.Config.ConfigSchema, { payloadVariant }));
  module.dispatch(
    create(Protobuf.ModuleConfig.ModuleConfigSchema, {
      payloadVariant: {
        case: "externalNotification",
        value: create(
          Protobuf.ModuleConfig.ModuleConfig_ExternalNotificationConfigSchema,
          { enabled: false, output: 77, nagTimeout: 987 },
        ),
      },
    }),
  );
  module.dispatch(
    create(Protobuf.ModuleConfig.ModuleConfigSchema, {
      payloadVariant: {
        case: "telemetry",
        value: create(
          Protobuf.ModuleConfig.ModuleConfig_TelemetryConfigSchema,
          { deviceUpdateInterval: 987 },
        ),
      },
    }),
  );
  for (const index of [0, 1, 2])
    channel.dispatch(
      create(Protobuf.Channel.ChannelSchema, {
        index,
        role: index ? 2 : 1,
        settings: {
          name: `Keep ${index}`,
          psk: new Uint8Array([4, 5, 6]),
          uplinkEnabled: true,
          moduleSettings: { positionPrecision: 12, isMuted: true },
        },
      }),
    );
  editor.setBaselineOwner(
    create(Protobuf.Mesh.UserSchema, {
      id: "!1234abcd",
      longName: "Keep long",
      shortName: "KEEP",
      isLicensed: true,
      publicKey: new Uint8Array([99]),
    }),
  );
  // These edits predate the preset and must survive every partial selection.
  editor.setRadioSection("device", { nodeInfoBroadcastSecs: 12345 });
  editor.setOwner(
    create(Protobuf.Mesh.UserSchema, {
      ...editor.owner.peek()!,
      longName: "My pending name",
    }),
  );
  return { editor, commit };
}

function snapshot(editor: ConfigEditor) {
  return structuredClone({
    radio: editor.radio.peek(),
    module: editor.modules.peek(),
    channels: Object.fromEntries(editor.channels.peek()),
    owner: editor.owner.peek(),
    staged: Object.fromEntries(editor.stagedAdminMessages.peek()),
  });
}

function setPath(object: object, path: string[], value: unknown) {
  let current = object as Record<string, unknown>;
  for (const part of path.slice(0, -1))
    current = current[part] as Record<string, unknown>;
  current[path.at(-1)!] = structuredClone(value);
}

describe("selective presets", () => {
  it.each(presetCatalog)(
    "$name changes only primary precision and Long Turbo, preserving existing drafts",
    async (preset) => {
      const { editor, commit } = fixture();
      editor.setChannel(
        create(Protobuf.Channel.ChannelSchema, {
          ...editor.channels.peek().get(1)!,
          settings: create(Protobuf.Channel.ChannelSettingsSchema, {
            name: "Pending private channel",
            psk: new Uint8Array([9, 8, 7]),
            downlinkEnabled: true,
            moduleSettings: { positionPrecision: 27 },
          }),
        }),
      );
      const before = structuredClone([...editor.channels.peek()]);
      before[0]![1].settings!.moduleSettings!.positionPrecision = 19;
      editor.setRadioSection("lora", {
        usePreset: false,
        modemPreset: Protobuf.Config.Config_LoRaConfig_ModemPreset.LONG_FAST,
      });
      expect(
        getPresetChanges(preset.id)
          .filter((change) => change.id.startsWith("channels."))
          .map((change) => change.id),
      ).toEqual(["channels.0.moduleSettings.positionPrecision"]);
      applyPreset(preset.id, { editor });
      expect([...editor.channels.peek()]).toEqual(before);
      expect([...editor.dirtyChannels.peek()].sort()).toEqual([0, 1]);
      expect(editor.radio.peek().lora?.usePreset).toBe(true);
      expect(editor.radio.peek().lora?.modemPreset).toBe(
        Protobuf.Config.Config_LoRaConfig_ModemPreset.LONG_TURBO,
      );
      await editor.commit();
      const messages = commit.mock.calls[0]?.[0] ?? [];
      // Save sends primary precision plus the user's existing private-channel draft.
      expect(
        messages.filter(
          (message) => message.payloadVariant.case === "setChannel",
        ),
      ).toHaveLength(2);
    },
  );
  it("applies the whole fixed preset without a field-selection step", () => {
    const { editor, commit } = fixture();
    editor.setRadioSection("display", { headingBold: true });
    editor.setRadioSection("lora", {
      modemPreset: Protobuf.Config.Config_LoRaConfig_ModemPreset.LONG_TURBO,
      usePreset: true,
      bandwidth: 125,
      spreadFactor: 8,
      codingRate: 7,
      txEnabled: false,
      txPower: 12,
      ignoreMqtt: false,
    });
    const before = structuredClone(editor.radio.peek().lora!);
    applyPreset("hp", { editor });
    expect(editor.radio.peek().display?.screenOnSecs).toBe(60);
    expect(editor.radio.peek().display?.headingBold).toBe(true);
    expect(editor.radio.peek().power?.isPowerSaving).toBe(true);
    expect(editor.radio.peek().lora).toEqual(before);
    expect(commit).not.toHaveBeenCalled();
  });

  it("sets NRF-TXT to US and enables Long Turbo while preserving transmit and MQTT fields", () => {
    const { editor } = fixture();
    editor.setRadioSection("lora", {
      modemPreset: Protobuf.Config.Config_LoRaConfig_ModemPreset.LONG_TURBO,
      txEnabled: false,
      txPower: 12,
      ignoreMqtt: false,
    });
    const before = structuredClone(editor.radio.peek().lora!);
    applyPreset("nrf-txt", { editor });
    expect(editor.radio.peek().lora).toEqual({
      ...before,
      usePreset: true,
      region: Protobuf.Config.Config_LoRaConfig_RegionCode.US,
    });
  });

  it("enables Hel-TXT long names and message bubbles", () => {
    const { editor } = fixture();
    applyPreset("hel-txt", { editor });
    expect(editor.radio.peek().display?.useLongNodeName).toBe(true);
    expect(editor.radio.peek().display?.enableMessageBubbles).toBe(true);
  });

  it("contains no imported LoRa default overrides in any preset", () => {
    for (const preset of presetCatalog) {
      expect(
        getPresetChanges(preset.id)
          .filter((change) => change.id.startsWith("radio.lora."))
          .map((change) => change.id),
      ).toEqual([
        "radio.lora.usePreset",
        "radio.lora.modemPreset",
        ...(["nrf-txt", "hel-txt"].includes(preset.id)
          ? ["radio.lora.region"]
          : []),
      ]);
    }
  });
  for (const preset of presetCatalog) {
    describe(preset.name, () => {
      for (const change of getPresetChanges(preset.id)) {
        it(`only overwrites ${change.id}`, () => {
          const { editor, commit } = fixture();
          const expected = snapshot(editor);
          const planned = getPresetChanges(preset.id, { editor }).find(
            (item) => item.id === change.id,
          )!;
          const path = change.id.split(".");
          if (path[0] === "channels" && path[2] !== "role")
            path.splice(2, 0, "settings");
          if (path.length === 1)
            expected.staged[change.id] = create(
              Protobuf.Admin.AdminMessageSchema,
              {
                payloadVariant: {
                  case:
                    change.id === "ringtone"
                      ? "setRingtoneMessage"
                      : "setCannedMessageModuleMessages",
                  value: String(planned.value),
                },
              },
            );
          else setPath(expected, path, planned.value);
          applyPreset(preset.id, { editor }, [change.id]);
          expect(snapshot(editor)).toEqual(expected);
          expect(commit).not.toHaveBeenCalled();
        });
      }
    });
  }

  it("does nothing for an explicitly empty internal selection", () => {
    const { editor } = fixture();
    const before = snapshot(editor);
    applyPreset("hp2", { editor }, []);
    expect(snapshot(editor)).toEqual(before);
  });

  it("rejects the whole selection before staging if one field is invalid", () => {
    const { editor } = fixture();
    const before = snapshot(editor);
    expect(() =>
      applyPreset("hp2", { editor }, ["radio.device.tzdef", "unknown"]),
    ).toThrow("Unknown preset setting");
    expect(snapshot(editor)).toEqual(before);
  });

  it("does not synthesize defaults for settings the node has not sent", () => {
    const { editor } = fixture();
    const io: ConfigEditorIo = {
      onConfig: () => () => {},
      onModuleConfig: () => () => {},
      onChannel: () => () => {},
      onDisconnect: () => () => {},
      commit: async () => Result.ok(undefined),
      send: async () => Result.ok(undefined),
    };
    const empty = new ConfigEditor(io);
    expect(() =>
      applyPreset("hp2", { editor: empty }, [
        "cannedMessages",
        "radio.device.tzdef",
      ]),
    ).toThrow("has not loaded");
    expect(empty.isDirty.peek()).toBe(false);
    // Connected, loaded fixtures still permit an explicit zero.
    applyPreset("hp2", { editor }, ["module.externalNotification.nagTimeout"]);
    expect(editor.modules.peek().externalNotification?.nagTimeout).toBe(0);
  });

  it("preserves an earlier staged ringtone when only messages are selected", () => {
    const { editor } = fixture();
    const ringtone = create(Protobuf.Admin.AdminMessageSchema, {
      payloadVariant: {
        case: "setRingtoneMessage",
        value: "Keep:d=4,o=5,b=100:c",
      },
    });
    editor.stageAdminMessage("ringtone", ringtone);
    applyPreset("hp2", { editor }, ["cannedMessages"]);
    expect(editor.stagedAdminMessages.peek().get("ringtone")).toBe(ringtone);
  });
});
