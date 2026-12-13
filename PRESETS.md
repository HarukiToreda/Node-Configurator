# Preset overwrite inventory

Open the Presets pop-up, choose a preset, and click **Apply preset** to stage every field listed for it, then review or edit on the normal settings tabs. Save sends all pending drafts to the node. There is no checkbox or confirmation step.

All presets preserve the modem preset (including Long Turbo), transmit settings, Ignore MQTT, and other LoRa tuning. HP and HP2 also preserve the region; NRF-TXT and Hel-TXT set US. HP preserves bold headings and sets a 60-second screen timeout.

Owner names gain a suffix derived from the connected node ID: four hexadecimal digits for long names, two for short names (one for HP2). Values below show prefixes.

Fields absent from this inventory are preserved in the web client, including security keys, Wi-Fi, role, and channels after slot 0. Channel keys are shown in hex. Android downloads import whole sections, may reset additional fields within them, and exclude LoRa entirely.

## NRF-TXT (42 fields)

| Field | Preset value |
| --- | --- |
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
| `channels.0.role` | PRIMARY (1) |
| `channels.0.channelNum` | 0 |
| `channels.0.psk` | 01 |
| `channels.0.name` | (empty) |
| `channels.0.id` | 0 |
| `channels.0.uplinkEnabled` | Off |
| `channels.0.downlinkEnabled` | Off |
| `channels.0.useAead` | Off |
| `channels.0.moduleSettings.positionPrecision` | 19 |
| `channels.0.moduleSettings.isMuted` | Off |
| `owner.longName` | NRF-TXT |
| `owner.shortName` | NT |
| `cannedMessages` | Test\|👍\|👎\|😀\|Hello\|Heard\|Enabling GPS\|share Location\|Come to me\|Going to you\|Help\|SOS |
| `ringtone` | Bubble:d=16,o=5,b=140:a6,b6,d7 |

## Hel-TXT (45 fields)

| Field | Preset value |
| --- | --- |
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
| `channels.0.role` | PRIMARY (1) |
| `channels.0.channelNum` | 0 |
| `channels.0.psk` | 01 |
| `channels.0.name` | (empty) |
| `channels.0.id` | 0 |
| `channels.0.uplinkEnabled` | Off |
| `channels.0.downlinkEnabled` | Off |
| `channels.0.useAead` | Off |
| `channels.0.moduleSettings.positionPrecision` | 19 |
| `channels.0.moduleSettings.isMuted` | Off |
| `owner.longName` | Hel-TXT |
| `owner.shortName` | HT |
| `cannedMessages` | Test\|Hello\|Heard\|Enabling GPS\|share Location\|Come to me\|Going to you\|Help\|SOS |
| `ringtone` | Bubble:d=16,o=5,b=140:a6,b6,d7 |

## HP (19 fields)

| Field | Preset value |
| --- | --- |
| `radio.bluetooth.mode` | FIXED_PIN (1) |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.screenOnSecs` | 60 |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
| `radio.power.isPowerSaving` | On |
| `channels.0.role` | PRIMARY (1) |
| `channels.0.channelNum` | 0 |
| `channels.0.psk` | 01 |
| `channels.0.name` | (empty) |
| `channels.0.id` | 0 |
| `channels.0.uplinkEnabled` | Off |
| `channels.0.downlinkEnabled` | Off |
| `channels.0.useAead` | Off |
| `channels.0.moduleSettings.positionPrecision` | 19 |
| `channels.0.moduleSettings.isMuted` | Off |
| `owner.longName` | Paper |
| `owner.shortName` | WP |
| `cannedMessages` | Test\|👍\|👎\|😀\|Hello\|Heard\|Enabling GPS\|share Location\|Come to me\|Going to you\|Help\|SOS |

## HP2 (19 fields)

| Field | Preset value |
| --- | --- |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
| `radio.bluetooth.mode` | FIXED_PIN (1) |
| `module.externalNotification.nagTimeout` | 0 |
| `channels.0.role` | PRIMARY (1) |
| `channels.0.channelNum` | 0 |
| `channels.0.psk` | 01 |
| `channels.0.name` | (empty) |
| `channels.0.id` | 0 |
| `channels.0.uplinkEnabled` | Off |
| `channels.0.downlinkEnabled` | Off |
| `channels.0.useAead` | Off |
| `channels.0.moduleSettings.positionPrecision` | 32 |
| `channels.0.moduleSettings.isMuted` | Off |
| `owner.longName` | HP2 |
| `owner.shortName` | HP2 |
| `cannedMessages` | Test\|👍\|👎\|😀\|Hello\|Heard\|Enabling GPS\|share Location\|Come to me\|Going to you\|Help\|SOS |
| `ringtone` | Bubble:d=16,o=5,b=140:a6,b6,d7 |
