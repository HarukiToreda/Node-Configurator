import { clone, create, type DescMessage } from "@bufbuild/protobuf";
import type {
  ModuleConfigSection,
  RadioConfigSection,
} from "@core/kmp/configEditor.ts";
import { Protobuf } from "@core/protobuf.ts";
import { presetPatches } from "./presetPatches.ts";
import {
  buildAndroidPresetDownload,
  presetCatalog,
  type PresetContext,
} from "./presets.ts";
import { fromBinary } from "@bufbuild/protobuf";

export interface PresetChange {
  readonly id: string;
  readonly group: string;
  readonly label: string;
  readonly value: unknown;
  readonly current: unknown;
  readonly available: boolean;
}

interface PlannedChange extends PresetChange {
  apply: () => void;
}
type Fields = Record<string, unknown>;
const fields = (value: unknown): Fields => (value ?? {}) as Fields;
const label = (key: string) =>
  key
    .replace(/([a-z\d])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());

const schemas: Record<string, DescMessage> = {
  "radio.device": Protobuf.Config.Config_DeviceConfigSchema,
  "radio.display": Protobuf.Config.Config_DisplayConfigSchema,
  "radio.bluetooth": Protobuf.Config.Config_BluetoothConfigSchema,
  "radio.position": Protobuf.Config.Config_PositionConfigSchema,
  "radio.power": Protobuf.Config.Config_PowerConfigSchema,
  "radio.lora": Protobuf.Config.Config_LoRaConfigSchema,
  "module.externalNotification":
    Protobuf.ModuleConfig.ModuleConfig_ExternalNotificationConfigSchema,
  "module.telemetry": Protobuf.ModuleConfig.ModuleConfig_TelemetryConfigSchema,
};

export function formatPresetValue(value: unknown, path?: string): string {
  if (value === undefined) return "Not loaded";
  if (path && typeof value === "number") {
    const parts = path.split(".");
    const schema =
      parts[0] === "channels"
        ? parts.at(-1) === "role"
          ? Protobuf.Channel.ChannelSchema
          : Protobuf.Channel.ChannelSettingsSchema
        : schemas[parts.slice(0, 2).join(".")];
    const field = schema?.fields.find(
      (field) => field.localName === parts.at(-1),
    );
    if (field?.fieldKind === "enum") {
      const name = field.enum.values.find(
        (entry) => entry.number === value,
      )?.name;
      if (name) return `${name} (${value})`;
    }
  }
  if (value instanceof Uint8Array)
    return (
      Array.from(value)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join(" ") || "Empty key"
    );
  if (typeof value === "boolean") return value ? "On" : "Off";
  if (value === "") return "(empty)";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

function planPreset(
  presetId: string,
  context?: PresetContext,
): PlannedChange[] {
  if (!Object.hasOwn(presetPatches, presetId))
    throw new Error(`Unknown preset: ${presetId}`);
  const id = presetId as keyof typeof presetPatches;
  const profile = fromBinary(
    Protobuf.ClientOnly.DeviceProfileSchema,
    buildAndroidPresetDownload(id).bytes,
  );
  const changes: PlannedChange[] = [];
  const editor = context?.editor;
  const addSection = (
    kind: "radio" | "module",
    section: string,
    values: object,
  ) => {
    const read = () =>
      fields(
        kind === "radio"
          ? editor?.radio.peek()[section as RadioConfigSection]
          : editor?.modules.peek()[section as ModuleConfigSection],
      );
    for (const [key, value] of Object.entries(values)) {
      if (key.startsWith("$")) continue;
      changes.push({
        id: `${kind}.${section}.${key}`,
        group: `${kind === "radio" ? "Radio" : "Module"} / ${label(section)}`,
        label: label(key),
        current: read()[key],
        value,
        available: !context || read()[key] !== undefined,
        apply: () => {
          if (kind === "radio")
            editor!.setRadioSection(section as RadioConfigSection, {
              [key]: value,
            });
          else
            editor!.setModuleSection(section as ModuleConfigSection, {
              [key]: value,
            });
        },
      });
    }
  };
  for (const patch of presetPatches[id])
    addSection(patch.kind, patch.section, patch.values);

  // A channel URL also carries LoRa defaults. Importing those would reset
  // Long Turbo, transmission, MQTT, and unrelated tuning. Only region belongs
  // to these presets; all other LoRa fields stay as read from the node.
  if (id === "nrf-txt" || id === "hel-txt")
    addSection("radio", "lora", {
      region: Protobuf.Config.Config_LoRaConfig_RegionCode.US,
    });

  for (const [index, imported] of (profile.channelUrl
    ? decodeChannels(profile.channelUrl)
    : decodeChannels(CHANNEL_URL)
  ).entries()) {
    const read = () => editor?.channels.peek().get(index);
    const addChannelField = (path: string, value: unknown) => {
      const getValue = () =>
        path === "role"
          ? read()?.role
          : path.startsWith("moduleSettings.")
            ? fields(read()?.settings?.moduleSettings)[path.split(".")[1]!]
            : fields(read()?.settings)[path];
      changes.push({
        id: `channels.${index}.${path}`,
        group: `Channel ${index}`,
        label: label(path.replace("moduleSettings.", "")),
        current: getValue(),
        value,
        available: !context || read() !== undefined,
        apply: () => {
          const channel = clone(Protobuf.Channel.ChannelSchema, read()!);
          if (path === "role")
            channel.role = value as Protobuf.Channel.Channel_Role;
          else {
            channel.settings ??= create(Protobuf.Channel.ChannelSettingsSchema);
            if (path.startsWith("moduleSettings.")) {
              channel.settings.moduleSettings ??= create(
                Protobuf.Channel.ModuleSettingsSchema,
              );
              Object.assign(channel.settings.moduleSettings, {
                [path.split(".")[1]!]: value,
              });
            } else Object.assign(channel.settings, { [path]: value });
          }
          editor!.setChannel(channel);
        },
      });
    };
    addChannelField(
      "role",
      index === 0
        ? Protobuf.Channel.Channel_Role.PRIMARY
        : Protobuf.Channel.Channel_Role.SECONDARY,
    );
    for (const [key, value] of Object.entries(imported)) {
      if (key.startsWith("$")) continue;
      if (key === "moduleSettings") {
        for (const [field, fieldValue] of Object.entries(fields(value))) {
          if (!field.startsWith("$"))
            addChannelField(
              `moduleSettings.${field}`,
              field === "positionPrecision" && id !== "hp2" ? 19 : fieldValue,
            );
        }
      } else addChannelField(key, value);
    }
  }

  const owner = editor?.owner.peek() ?? context?.myNode?.user;
  const suffix =
    owner?.id
      .replace(/[^\da-f]/gi, "")
      .slice(-4)
      .toUpperCase() ?? "";
  const [longPrefix, shortPrefix, length] =
    id === "nrf-txt"
      ? ["NRF-TXT", "NT", 2]
      : id === "hel-txt"
        ? ["Hel-TXT", "HT", 2]
        : id === "hp"
          ? ["Paper", "WP", 2]
          : ["HP2", "HP2", 1];
  for (const [key, value] of Object.entries({
    longName: suffix ? `${longPrefix} ${suffix}` : longPrefix,
    shortName: suffix
      ? `${shortPrefix}${suffix.slice(-Number(length))}`
      : shortPrefix,
  })) {
    changes.push({
      id: `owner.${key}`,
      group: "Owner",
      label: label(key),
      value,
      current: fields(owner)[key],
      available: !context || !!owner,
      apply: () => {
        const current = clone(
          Protobuf.Mesh.UserSchema,
          editor!.owner.peek() ?? owner!,
        );
        Object.assign(current, { [key]: value });
        editor!.setOwner(current);
      },
    });
  }
  for (const [key, value, variant] of [
    [
      "cannedMessages",
      profile.cannedMessages,
      "setCannedMessageModuleMessages",
    ],
    ["ringtone", profile.ringtone, "setRingtoneMessage"],
  ] as const) {
    if (key === "ringtone" && id === "hp") continue;
    const staged = editor?.stagedAdminMessages.peek().get(key)?.payloadVariant;
    changes.push({
      id: key,
      group: "Messages and sound",
      label: label(key),
      value,
      current:
        staged?.case === variant ? staged.value : context?.messages?.[key],
      available: true,
      apply: () =>
        editor!.stageAdminMessage(
          key,
          create(Protobuf.Admin.AdminMessageSchema, {
            payloadVariant: { case: variant, value: value ?? "" },
          }),
        ),
    });
  }
  return changes;
}

// The original four web presets use the same channel URL. Android exports
// remain complete DeviceProfiles; they do not implement field selection.
const CHANNEL_URL =
  "https://meshtastic.org/e/#CgcSAQE6AgggEhYIARj6ASALKAU4AUADSAFQG2gBwAYB";
function decodeChannels(url: string): Protobuf.Channel.ChannelSettings[] {
  const encoded = new URL(url).hash
    .slice(1)
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  return fromBinary(
    Protobuf.AppOnly.ChannelSetSchema,
    Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)),
  ).settings;
}

export function getPresetChanges(
  presetId: string,
  context?: PresetContext,
): PresetChange[] {
  return planPreset(presetId, context).map(
    ({ apply: _apply, ...change }) => change,
  );
}

/** Apply the fixed preset by default; validate every write before staging. */
export function applyPreset(
  presetId: string,
  context: PresetContext,
  selectedIds?: readonly string[],
) {
  const changes = planPreset(presetId, context);
  const selected = new Set(selectedIds ?? changes.map((change) => change.id));
  const byId = new Map(changes.map((change) => [change.id, change]));
  for (const id of selected) {
    const change = byId.get(id);
    if (!change) throw new Error(`Unknown preset setting: ${id}`);
    if (!change.available)
      throw new Error(
        `${change.group} / ${change.label} has not loaded from the node. Reconnect before applying it.`,
      );
  }
  for (const change of changes) if (selected.has(change.id)) change.apply();
  return presetCatalog.find((preset) => preset.id === presetId)!;
}
