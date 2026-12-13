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
  const commit = vi.fn(async () => Result.ok(undefined));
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

  it("does nothing for an empty or omitted selection", () => {
    const { editor } = fixture();
    const before = snapshot(editor);
    applyPreset("nrf-txt", { editor });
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
