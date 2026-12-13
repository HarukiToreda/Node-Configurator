import { create, toBinary } from "@bufbuild/protobuf";
import { Protobuf } from "@core/protobuf.ts";
import type { ConfigEditor } from "@core/kmp/configEditor.ts";

export interface PresetDefinition {
  id: string;
  name: string;
  description: string;
  highlights: readonly string[];
}

export interface PresetDownloadDefinition {
  name: string;
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
}

export interface PresetContext {
  editor: ConfigEditor;
  myNode?: Protobuf.Mesh.NodeInfo;
  messages?: { cannedMessages?: string; ringtone?: string };
}

const NRF_TXT_CANNED_MESSAGES =
  "Test|\u{1F44D}|\u{1F44E}|\u{1F600}|Hello|Heard|Enabling GPS|share Location|Come to me|Going to you|Help|SOS";
const NRF_TXT_RINGTONE = "Bubble:d=16,o=5,b=140:a6,b6,d7";

const HEL_TXT_CANNED_MESSAGES =
  "Test|Hello|Heard|Enabling GPS|share Location|Come to me|Going to you|Help|SOS";
const HEL_TXT_RINGTONE = "Bubble:d=16,o=5,b=140:a6,b6,d7";

const HP_CANNED_MESSAGES =
  "Test|\u{1F44D}|\u{1F44E}|\u{1F600}|Hello|Heard|Enabling GPS|share Location|Come to me|Going to you|Help|SOS";

const HP2_CANNED_MESSAGES =
  "Test|\u{1F44D}|\u{1F44E}|\u{1F600}|Hello|Heard|Enabling GPS|share Location|Come to me|Going to you|Help|SOS";
const HP2_RINGTONE = "Bubble:d=16,o=5,b=140:a6,b6,d7";

export const presetCatalog: readonly PresetDefinition[] = [
  {
    id: "nrf-txt",
    name: "NRF-TXT",
    description:
      "Loads your NRF-TXT baseline into the same editable draft system Haru Client uses.",
    highlights: [
      "Sets device, display, bluetooth, position, external notification, telemetry, and US region.",
      "Sets Long Turbo and primary-channel precision to within 150 feet / 50 meters; preserves other channel settings.",
      "Builds owner long/short names from the connected node id.",
      "Queues canned messages and ringtone so Save pushes them with the rest of the preset.",
    ],
  },
  {
    id: "hel-txt",
    name: "Hel-TXT",
    description:
      "Loads your Hel-TXT baseline with Heltec-friendly buzzer, GPS, notification, and power defaults.",
    highlights: [
      "Sets device, display, power saving, bluetooth, position GPIOs, telemetry, and US region.",
      "Sets Long Turbo and primary-channel precision to within 150 feet / 50 meters; preserves other channel settings.",
      "Builds owner long/short names from the connected node id.",
      "Queues canned messages and ringtone so Save pushes them with the rest of the preset.",
    ],
  },
  {
    id: "hp",
    name: "HP",
    description:
      "Loads your HP Paper baseline with simpler display defaults, power saving, canned messages, and Paper owner naming.",
    highlights: [
      "Sets bluetooth pairing mode, time zone, display formatting, power saving, and the preset region.",
      "Sets Long Turbo and primary-channel precision to within 150 feet / 50 meters; preserves other channel settings.",
      "Builds owner long/short names from the connected node id using Paper / WP.",
      "Queues canned messages so Save pushes them with the rest of the preset.",
    ],
  },
  {
    id: "hp2",
    name: "HP2",
    description:
      "Loads your HP2 baseline with imperial display formatting, fixed-PIN bluetooth, a disabled external notification nag timeout, canned messages, and ringtone.",
    highlights: [
      "Sets device time zone, display units/clock format, and bluetooth pairing mode.",
      "Disables the external notification nag timeout.",
      "Sets Long Turbo and primary-channel precision to within 150 feet / 50 meters; preserves the region and other channel settings.",
      "Builds owner long/short names from the connected node id using HP2.",
      "Queues canned messages and ringtone so Save pushes them with the rest of the preset.",
    ],
  },
] as const;

export function buildAndroidPresetDownload(
  presetId: string,
): PresetDownloadDefinition {
  let profile: Protobuf.ClientOnly.DeviceProfile;
  let fileName: string;
  let name: string;

  if (presetId === "nrf-txt") {
    profile = buildNrfTxtAndroidProfile();
    fileName = "nrf-txt_nodeConfig.cfg";
    name = "NRF-TXT";
  } else if (presetId === "hel-txt") {
    profile = buildHelTxtAndroidProfile();
    fileName = "hel-txt_nodeConfig.cfg";
    name = "Hel-TXT";
  } else if (presetId === "hp") {
    profile = buildHpAndroidProfile();
    fileName = "hp_nodeConfig.cfg";
    name = "HP";
  } else if (presetId === "hp2") {
    profile = buildHp2AndroidProfile();
    fileName = "hp2_nodeConfig.cfg";
    name = "HP2";
  } else {
    throw new Error(`Android export is not available for preset: ${presetId}`);
  }

  return {
    name,
    fileName,
    mimeType: "application/octet-stream",
    bytes: toBinary(Protobuf.ClientOnly.DeviceProfileSchema, profile),
  };
}

function buildNrfTxtAndroidProfile(): Protobuf.ClientOnly.DeviceProfile {
  return create(Protobuf.ClientOnly.DeviceProfileSchema, {
    longName: "NRF-TXT",
    shortName: "NRTX",
    config: create(Protobuf.LocalOnly.LocalConfigSchema, {
      device: create(Protobuf.Config.Config_DeviceConfigSchema, {
        buzzerGpio: 33,
        tzdef: "EST5EDT,M3.2.0,M11.1.0",
      }),
      display: create(Protobuf.Config.Config_DisplayConfigSchema, {
        screenOnSecs: 60,
        headingBold: true,
        units: Protobuf.Config.Config_DisplayConfig_DisplayUnits.IMPERIAL,
        use12hClock: true,
        useLongNodeName: true,
        enableMessageBubbles: true,
      }),
      bluetooth: create(Protobuf.Config.Config_BluetoothConfigSchema, {
        enabled: true,
        mode: Protobuf.Config.Config_BluetoothConfig_PairingMode.FIXED_PIN,
      }),
      position: create(Protobuf.Config.Config_PositionConfigSchema, {
        gpsMode: Protobuf.Config.Config_PositionConfig_GpsMode.DISABLED,
      }),
    }),
    moduleConfig: create(Protobuf.LocalOnly.LocalModuleConfigSchema, {
      externalNotification: create(
        Protobuf.ModuleConfig.ModuleConfig_ExternalNotificationConfigSchema,
        {
          enabled: true,
          active: true,
          alertBell: true,
          alertBellBuzzer: true,
          alertMessage: true,
          alertMessageBuzzer: true,
          output: 35,
          outputBuzzer: 33,
          usePwm: true,
        },
      ),
      telemetry: create(
        Protobuf.ModuleConfig.ModuleConfig_TelemetryConfigSchema,
        {
          deviceUpdateInterval: 300,
          environmentUpdateInterval: 300,
          environmentMeasurementEnabled: true,
          environmentScreenEnabled: true,
          environmentDisplayFahrenheit: true,
          airQualityEnabled: true,
          airQualityInterval: 300,
          deviceTelemetryEnabled: true,
        },
      ),
    }),
    ringtone: NRF_TXT_RINGTONE,
    cannedMessages: NRF_TXT_CANNED_MESSAGES,
  });
}

function buildHelTxtAndroidProfile(): Protobuf.ClientOnly.DeviceProfile {
  return create(Protobuf.ClientOnly.DeviceProfileSchema, {
    longName: "Hel-TXT",
    shortName: "HT",
    config: create(Protobuf.LocalOnly.LocalConfigSchema, {
      device: create(Protobuf.Config.Config_DeviceConfigSchema, {
        buzzerGpio: 6,
        tzdef: "EST5EDT,M3.2.0,M11.1.0",
      }),
      display: create(Protobuf.Config.Config_DisplayConfigSchema, {
        screenOnSecs: 60,
        headingBold: true,
        units: Protobuf.Config.Config_DisplayConfig_DisplayUnits.IMPERIAL,
        use12hClock: true,
        useLongNodeName: true,
        enableMessageBubbles: true,
      }),
      power: create(Protobuf.Config.Config_PowerConfigSchema, {
        isPowerSaving: true,
      }),
      bluetooth: create(Protobuf.Config.Config_BluetoothConfigSchema, {
        enabled: true,
        mode: Protobuf.Config.Config_BluetoothConfig_PairingMode.FIXED_PIN,
      }),
      position: create(Protobuf.Config.Config_PositionConfigSchema, {
        gpsMode: Protobuf.Config.Config_PositionConfig_GpsMode.DISABLED,
        rxGpio: 5,
        txGpio: 4,
        gpsEnGpio: 3,
      }),
    }),
    moduleConfig: create(Protobuf.LocalOnly.LocalModuleConfigSchema, {
      externalNotification: create(
        Protobuf.ModuleConfig.ModuleConfig_ExternalNotificationConfigSchema,
        {
          enabled: true,
          active: true,
          alertBell: true,
          alertBellBuzzer: true,
          alertMessage: true,
          alertMessageBuzzer: true,
          outputBuzzer: 6,
          usePwm: true,
        },
      ),
      telemetry: create(
        Protobuf.ModuleConfig.ModuleConfig_TelemetryConfigSchema,
        {
          deviceUpdateInterval: 300,
          environmentUpdateInterval: 300,
          environmentMeasurementEnabled: true,
          environmentScreenEnabled: true,
          environmentDisplayFahrenheit: true,
          airQualityEnabled: true,
          airQualityInterval: 300,
          deviceTelemetryEnabled: true,
        },
      ),
    }),
    ringtone: HEL_TXT_RINGTONE,
    cannedMessages: HEL_TXT_CANNED_MESSAGES,
  });
}

function buildHpAndroidProfile(): Protobuf.ClientOnly.DeviceProfile {
  return create(Protobuf.ClientOnly.DeviceProfileSchema, {
    longName: "Paper",
    shortName: "WP",
    config: create(Protobuf.LocalOnly.LocalConfigSchema, {
      device: create(Protobuf.Config.Config_DeviceConfigSchema, {
        tzdef: "EST5EDT,M3.2.0,M11.1.0",
      }),
      display: create(Protobuf.Config.Config_DisplayConfigSchema, {
        screenOnSecs: 60,
        units: Protobuf.Config.Config_DisplayConfig_DisplayUnits.IMPERIAL,
        use12hClock: true,
      }),
      power: create(Protobuf.Config.Config_PowerConfigSchema, {
        isPowerSaving: true,
      }),
      bluetooth: create(Protobuf.Config.Config_BluetoothConfigSchema, {
        enabled: true,
        mode: Protobuf.Config.Config_BluetoothConfig_PairingMode.FIXED_PIN,
      }),
    }),
    cannedMessages: HP_CANNED_MESSAGES,
  });
}

function buildHp2AndroidProfile(): Protobuf.ClientOnly.DeviceProfile {
  return create(Protobuf.ClientOnly.DeviceProfileSchema, {
    longName: "HP2",
    shortName: "HP2",
    config: create(Protobuf.LocalOnly.LocalConfigSchema, {
      device: create(Protobuf.Config.Config_DeviceConfigSchema, {
        tzdef: "EST5EDT,M3.2.0,M11.1.0",
      }),
      display: create(Protobuf.Config.Config_DisplayConfigSchema, {
        units: Protobuf.Config.Config_DisplayConfig_DisplayUnits.IMPERIAL,
        use12hClock: true,
      }),
      bluetooth: create(Protobuf.Config.Config_BluetoothConfigSchema, {
        enabled: true,
        mode: Protobuf.Config.Config_BluetoothConfig_PairingMode.FIXED_PIN,
      }),
    }),
    moduleConfig: create(Protobuf.LocalOnly.LocalModuleConfigSchema, {
      externalNotification: create(
        Protobuf.ModuleConfig.ModuleConfig_ExternalNotificationConfigSchema,
        {
          nagTimeout: 0,
        },
      ),
    }),
    ringtone: HP2_RINGTONE,
    cannedMessages: HP2_CANNED_MESSAGES,
  });
}

export {
  applyPreset,
  getPresetChanges,
  formatPresetValue,
} from "./presetChanges.ts";
