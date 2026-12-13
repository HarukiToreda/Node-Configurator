# Preset overwrite inventory

Nothing is selected by default. Only checked fields are staged in the web client. Unchecked fields and earlier drafts are preserved. Save sends all pending drafts, including manual edits made before loading a preset.

This inventory is generated from the preset planner. It includes the zero, Off, empty-string and empty-list values that the old full LoRa/channel imports silently overwrote. Selecting those values explicitly resets that field.

Owner names gain a suffix derived from the connected node ID. The values below show the prefix when no node is connected. Long names append the last four hexadecimal digits; short names append the last two, except HP2, which appends the last one.

Presets do not change device private/public/admin keys, Wi-Fi settings, node role, channels after slot 0, or any other field absent from this inventory. Channel encryption keys are shown in hex.

Android .cfg downloads remain full DeviceProfiles. The web checkboxes do not control Android imports; Android chooses whole sections and can reset additional fields within those sections.

## NRF-TXT (61 selectable fields)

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
| `radio.lora.usePreset` | On |
| `radio.lora.modemPreset` | LONG_FAST (0) |
| `radio.lora.bandwidth` | 250 |
| `radio.lora.spreadFactor` | 11 |
| `radio.lora.codingRate` | 5 |
| `radio.lora.frequencyOffset` | 0 |
| `radio.lora.region` | UNSET (0) |
| `radio.lora.hopLimit` | 3 |
| `radio.lora.txEnabled` | On |
| `radio.lora.txPower` | 27 |
| `radio.lora.channelNum` | 0 |
| `radio.lora.overrideDutyCycle` | Off |
| `radio.lora.sx126xRxBoostedGain` | On |
| `radio.lora.overrideFrequency` | 0 |
| `radio.lora.paFanDisabled` | Off |
| `radio.lora.ignoreIncoming` | [] |
| `radio.lora.ignoreMqtt` | On |
| `radio.lora.configOkToMqtt` | Off |
| `radio.lora.femLnaMode` | DISABLED (0) |
| `radio.lora.serialHalOnly` | Off |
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

## Hel-TXT (62 selectable fields)

| Field | Preset value |
| --- | --- |
| `radio.device.buzzerGpio` | 6 |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.screenOnSecs` | 60 |
| `radio.display.headingBold` | On |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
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
| `radio.lora.usePreset` | On |
| `radio.lora.modemPreset` | LONG_FAST (0) |
| `radio.lora.bandwidth` | 250 |
| `radio.lora.spreadFactor` | 11 |
| `radio.lora.codingRate` | 5 |
| `radio.lora.frequencyOffset` | 0 |
| `radio.lora.region` | US (1) |
| `radio.lora.hopLimit` | 3 |
| `radio.lora.txEnabled` | On |
| `radio.lora.txPower` | 27 |
| `radio.lora.channelNum` | 0 |
| `radio.lora.overrideDutyCycle` | Off |
| `radio.lora.sx126xRxBoostedGain` | On |
| `radio.lora.overrideFrequency` | 0 |
| `radio.lora.paFanDisabled` | Off |
| `radio.lora.ignoreIncoming` | [] |
| `radio.lora.ignoreMqtt` | On |
| `radio.lora.configOkToMqtt` | Off |
| `radio.lora.femLnaMode` | DISABLED (0) |
| `radio.lora.serialHalOnly` | Off |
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

## HP (39 selectable fields)

| Field | Preset value |
| --- | --- |
| `radio.bluetooth.mode` | FIXED_PIN (1) |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.headingBold` | On |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
| `radio.power.isPowerSaving` | On |
| `radio.lora.usePreset` | On |
| `radio.lora.modemPreset` | LONG_FAST (0) |
| `radio.lora.bandwidth` | 250 |
| `radio.lora.spreadFactor` | 11 |
| `radio.lora.codingRate` | 5 |
| `radio.lora.frequencyOffset` | 0 |
| `radio.lora.region` | UNSET (0) |
| `radio.lora.hopLimit` | 3 |
| `radio.lora.txEnabled` | On |
| `radio.lora.txPower` | 27 |
| `radio.lora.channelNum` | 0 |
| `radio.lora.overrideDutyCycle` | Off |
| `radio.lora.sx126xRxBoostedGain` | On |
| `radio.lora.overrideFrequency` | 0 |
| `radio.lora.paFanDisabled` | Off |
| `radio.lora.ignoreIncoming` | [] |
| `radio.lora.ignoreMqtt` | On |
| `radio.lora.configOkToMqtt` | Off |
| `radio.lora.femLnaMode` | DISABLED (0) |
| `radio.lora.serialHalOnly` | Off |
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

## HP2 (39 selectable fields)

| Field | Preset value |
| --- | --- |
| `radio.device.tzdef` | EST5EDT,M3.2.0,M11.1.0 |
| `radio.display.units` | IMPERIAL (1) |
| `radio.display.use12hClock` | On |
| `radio.bluetooth.mode` | FIXED_PIN (1) |
| `module.externalNotification.nagTimeout` | 0 |
| `radio.lora.usePreset` | On |
| `radio.lora.modemPreset` | LONG_FAST (0) |
| `radio.lora.bandwidth` | 250 |
| `radio.lora.spreadFactor` | 11 |
| `radio.lora.codingRate` | 5 |
| `radio.lora.frequencyOffset` | 0 |
| `radio.lora.region` | UNSET (0) |
| `radio.lora.hopLimit` | 3 |
| `radio.lora.txEnabled` | On |
| `radio.lora.txPower` | 27 |
| `radio.lora.channelNum` | 0 |
| `radio.lora.overrideDutyCycle` | Off |
| `radio.lora.sx126xRxBoostedGain` | On |
| `radio.lora.overrideFrequency` | 0 |
| `radio.lora.paFanDisabled` | Off |
| `radio.lora.ignoreIncoming` | [] |
| `radio.lora.ignoreMqtt` | On |
| `radio.lora.configOkToMqtt` | Off |
| `radio.lora.femLnaMode` | DISABLED (0) |
| `radio.lora.serialHalOnly` | Off |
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
