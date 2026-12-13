import { Protobuf } from "@core/protobuf.ts";

export const presetPatches = {
  "nrf-txt": [
    {
      kind: "radio",
      section: "device",
      values: { buzzerGpio: 33, tzdef: "EST5EDT,M3.2.0,M11.1.0" },
    },
    {
      kind: "radio",
      section: "display",
      values: {
        screenOnSecs: 60,
        headingBold: true,
        units: Protobuf.Config.Config_DisplayConfig_DisplayUnits.IMPERIAL,
        use12hClock: true,
        useLongNodeName: true,
        enableMessageBubbles: true,
      },
    },
    {
      kind: "radio",
      section: "bluetooth",
      values: {
        mode: Protobuf.Config.Config_BluetoothConfig_PairingMode.FIXED_PIN,
      },
    },
    {
      kind: "radio",
      section: "position",
      values: {
        gpsMode: Protobuf.Config.Config_PositionConfig_GpsMode.DISABLED,
      },
    },
    {
      kind: "module",
      section: "externalNotification",
      values: {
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
    },
    {
      kind: "module",
      section: "telemetry",
      values: {
        deviceUpdateInterval: 300,
        environmentUpdateInterval: 300,
        environmentMeasurementEnabled: true,
        environmentScreenEnabled: true,
        environmentDisplayFahrenheit: true,
        airQualityEnabled: true,
        airQualityInterval: 300,
        deviceTelemetryEnabled: true,
      },
    },
  ],
  "hel-txt": [
    {
      kind: "radio",
      section: "device",
      values: { buzzerGpio: 6, tzdef: "EST5EDT,M3.2.0,M11.1.0" },
    },
    {
      kind: "radio",
      section: "display",
      values: {
        screenOnSecs: 60,
        headingBold: true,
        units: Protobuf.Config.Config_DisplayConfig_DisplayUnits.IMPERIAL,
        use12hClock: true,
        useLongNodeName: true,
        enableMessageBubbles: true,
      },
    },
    { kind: "radio", section: "power", values: { isPowerSaving: true } },
    {
      kind: "radio",
      section: "bluetooth",
      values: {
        mode: Protobuf.Config.Config_BluetoothConfig_PairingMode.FIXED_PIN,
      },
    },
    {
      kind: "radio",
      section: "position",
      values: {
        gpsMode: Protobuf.Config.Config_PositionConfig_GpsMode.DISABLED,
        rxGpio: 5,
        txGpio: 4,
        gpsEnGpio: 3,
      },
    },
    {
      kind: "module",
      section: "externalNotification",
      values: {
        enabled: true,
        active: true,
        alertBell: true,
        alertBellBuzzer: true,
        alertMessage: true,
        alertMessageBuzzer: true,
        outputBuzzer: 6,
        usePwm: true,
      },
    },
    {
      kind: "module",
      section: "telemetry",
      values: {
        deviceUpdateInterval: 300,
        environmentUpdateInterval: 300,
        environmentMeasurementEnabled: true,
        environmentScreenEnabled: true,
        environmentDisplayFahrenheit: true,
        airQualityEnabled: true,
        airQualityInterval: 300,
        deviceTelemetryEnabled: true,
      },
    },
  ],
  hp: [
    {
      kind: "radio",
      section: "bluetooth",
      values: {
        mode: Protobuf.Config.Config_BluetoothConfig_PairingMode.FIXED_PIN,
      },
    },
    {
      kind: "radio",
      section: "device",
      values: { tzdef: "EST5EDT,M3.2.0,M11.1.0" },
    },
    {
      kind: "radio",
      section: "display",
      values: {
        screenOnSecs: 60,
        units: Protobuf.Config.Config_DisplayConfig_DisplayUnits.IMPERIAL,
        use12hClock: true,
      },
    },
    { kind: "radio", section: "power", values: { isPowerSaving: true } },
  ],
  hp2: [
    {
      kind: "radio",
      section: "device",
      values: { tzdef: "EST5EDT,M3.2.0,M11.1.0" },
    },
    {
      kind: "radio",
      section: "display",
      values: {
        units: Protobuf.Config.Config_DisplayConfig_DisplayUnits.IMPERIAL,
        use12hClock: true,
      },
    },
    {
      kind: "radio",
      section: "bluetooth",
      values: {
        mode: Protobuf.Config.Config_BluetoothConfig_PairingMode.FIXED_PIN,
      },
    },
    {
      kind: "module",
      section: "externalNotification",
      values: { nagTimeout: 0 },
    },
  ],
} as const;
