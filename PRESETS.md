# Preset overwrite inventory

Open the Presets pop-up, choose a preset, and click **Apply preset** to stage every field listed for it, then review or edit on the normal settings tabs. Save sends all pending drafts to the node. There is no checkbox or confirmation step.

All presets enable Long Turbo and set only the primary channel position precision to 19 bits (Within 150 feet / 50 meters), the closest option below Precise. Every other channel field, every secondary channel, transmit settings, Ignore MQTT, and other LoRa tuning are preserved. HP and HP2 also preserve the region; NRF-TXT and Hel-TXT set US. HP preserves bold headings and sets a 60-second screen timeout.

Owner names gain a suffix derived from the connected node ID: four hexadecimal digits for long names, two for short names (one for HP2). Values below show prefixes.

Fields absent from this inventory are preserved in the web client, including security keys, Wi-Fi, role, and channel names, encryption keys, roles, and MQTT flags. Android downloads import whole sections, may reset additional fields within them, and exclude LoRa entirely.

## NRF-TXT (35 fields)

| Field | Preset value |
| --- | --- |
| `radio.lora.usePreset` | On |
| `radio.lora.modemPreset` | LONG_TURBO (10) |
| `channels.0.moduleSettings.positionPrecision` | 19 (Within 150 feet / 50 meters) |
| `radio.device.buzzerGpio` | 33 |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.screenOnSecs` | 60 |
| `radio.display.headingBold` | On |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
| `radio.display.useLongNodeName` | On |
| `radio.display.enableMessageBubbles` | On |
| `radio.bluetooth.mode` | FIXED_PIN (1) |
| `radio.position.gpsMode` | DISABLED (0) |
| `module.externalNotification.enabled` | On |
| `module.externalNotification.active` | On |
| `module.externalNotification.alertBell` | On |
| `module.externalNotification.alertBellBuzzer` | On |
| `module.externalNotification.alertMessage` | On |
| `module.externalNotification.alertMessageBuzzer` | On |
| `module.externalNotification.output` | 35 |
| `module.externalNotification.outputBuzzer` | 33 |
| `module.externalNotification.usePwm` | On |
| `module.telemetry.deviceUpdateInterval` | 300 |
| `module.telemetry.environmentUpdateInterval` | 300 |
| `module.telemetry.environmentMeasurementEnabled` | On |
| `module.telemetry.environmentScreenEnabled` | On |
| `module.telemetry.environmentDisplayFahrenheit` | On |
| `module.telemetry.airQualityEnabled` | On |
| `module.telemetry.airQualityInterval` | 300 |
| `module.telemetry.deviceTelemetryEnabled` | On |
| `radio.lora.region` | US (1) |
| `owner.longName` | NRF-TXT |
| `owner.shortName` | NT |
| `cannedMessages` | Test\|👍\|👎\|😀\|Hello\|Heard\|Enabling GPS\|share Location\|Come to me\|Going to you\|Help\|SOS |
| `ringtone` | Bubble:d=16,o=5,b=140:a6,b6,d7 |

## Hel-TXT (38 fields)

| Field | Preset value |
| --- | --- |
| `radio.lora.usePreset` | On |
| `radio.lora.modemPreset` | LONG_TURBO (10) |
| `channels.0.moduleSettings.positionPrecision` | 19 (Within 150 feet / 50 meters) |
| `radio.device.buzzerGpio` | 6 |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.screenOnSecs` | 60 |
| `radio.display.headingBold` | On |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
| `radio.display.useLongNodeName` | On |
| `radio.display.enableMessageBubbles` | On |
| `radio.power.isPowerSaving` | On |
| `radio.bluetooth.mode` | FIXED_PIN (1) |
| `radio.position.gpsMode` | DISABLED (0) |
| `radio.position.rxGpio` | 5 |
| `radio.position.txGpio` | 4 |
| `radio.position.gpsEnGpio` | 3 |
| `module.externalNotification.enabled` | On |
| `module.externalNotification.active` | On |
| `module.externalNotification.alertBell` | On |
| `module.externalNotification.alertBellBuzzer` | On |
| `module.externalNotification.alertMessage` | On |
| `module.externalNotification.alertMessageBuzzer` | On |
| `module.externalNotification.outputBuzzer` | 6 |
| `module.externalNotification.usePwm` | On |
| `module.telemetry.deviceUpdateInterval` | 300 |
| `module.telemetry.environmentUpdateInterval` | 300 |
| `module.telemetry.environmentMeasurementEnabled` | On |
| `module.telemetry.environmentScreenEnabled` | On |
| `module.telemetry.environmentDisplayFahrenheit` | On |
| `module.telemetry.airQualityEnabled` | On |
| `module.telemetry.airQualityInterval` | 300 |
| `module.telemetry.deviceTelemetryEnabled` | On |
| `radio.lora.region` | US (1) |
| `owner.longName` | Hel-TXT |
| `owner.shortName` | HT |
| `cannedMessages` | Test\|Hello\|Heard\|Enabling GPS\|share Location\|Come to me\|Going to you\|Help\|SOS |
| `ringtone` | Bubble:d=16,o=5,b=140:a6,b6,d7 |

## HP (12 fields)

| Field | Preset value |
| --- | --- |
| `radio.lora.usePreset` | On |
| `radio.lora.modemPreset` | LONG_TURBO (10) |
| `channels.0.moduleSettings.positionPrecision` | 19 (Within 150 feet / 50 meters) |
| `radio.bluetooth.mode` | FIXED_PIN (1) |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.screenOnSecs` | 60 |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
| `radio.power.isPowerSaving` | On |
| `owner.longName` | Paper |
| `owner.shortName` | WP |
| `cannedMessages` | Test\|👍\|👎\|😀\|Hello\|Heard\|Enabling GPS\|share Location\|Come to me\|Going to you\|Help\|SOS |

## HP2 (12 fields)

| Field | Preset value |
| --- | --- |
| `radio.lora.usePreset` | On |
| `radio.lora.modemPreset` | LONG_TURBO (10) |
| `channels.0.moduleSettings.positionPrecision` | 19 (Within 150 feet / 50 meters) |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
| `radio.bluetooth.mode` | FIXED_PIN (1) |
| `module.externalNotification.nagTimeout` | 0 |
| `owner.longName` | HP2 |
| `owner.shortName` | HP2 |
| `cannedMessages` | Test\|👍\|👎\|😀\|Hello\|Heard\|Enabling GPS\|share Location\|Come to me\|Going to you\|Help\|SOS |
| `ringtone` | Bubble:d=16,o=5,b=140:a6,b6,d7 |
