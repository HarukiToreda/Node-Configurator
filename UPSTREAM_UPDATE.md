# Upstream update — December 13, 2026

Haru Client is based on Meshtastic web `f181d3ffb60f1119f9318f9421daa5af3d56aa68`
(main, December 10, 2026): https://github.com/meshtastic/web/commit/f181d3ffb60f1119f9318f9421daa5af3d56aa68

The original local checkout is preserved on `backup/pre-upstream-2026-12-13`.
The update adopts upstream's Kotlin browser SDK, current protobufs, new shell,
settings, messaging, connection recovery, and storage. Haru features are ported
on top: four fixed presets and Android downloads, raw ANSI serial logs,
waypoint editor/list and geofence overlays, split panes, time sync, timezone
choices, display toggles, canned-message rows, ringtone preview, unrestricted
ADC multiplier override, branding, and GitHub Pages subpath deployment.

## Preset safety

See [PRESETS.md](PRESETS.md) for every field each preset changes. Apply stages the complete preset immediately and closes the pop-up, without a checklist or dedicated page. Fields merge into current records, preserving unrelated settings and drafts. HP preserves bold headings and sets a 60-second timeout; Hel-TXT enables long names and message bubbles; NRF-TXT uses US. All presets enable Long Turbo and change only primary-channel position precision to 19 bits (Within 150 feet / 50 meters). Every other channel field and all secondary channels, transmit settings, Ignore MQTT, and other LoRa tuning are preserved. HP and HP2 preserve the existing region.

Android files use whole-section imports and exclude LoRa entirely to avoid resetting modem and transmit values. Use the web client for safe region changes.

English translations ship with the app, and optional language downloads use a build-specific cache key. The audit checks literal translation references and rendered desktop/mobile pages, dropdowns, and stale translation responses. Haru uses an original H mark; Meshtastic logo assets have been removed while license notices remain.

## Save and reconnect

Save follows the firmware restart and fresh SDK handshake. If the link has not
dropped within 15 seconds, it explicitly cycles the connection to fetch actual
node settings. Save is not confirmed solely from optimistic editor values.
A failed refresh is reported separately from a failed write. The SDK retries
lost connections, re-reads config/module/channel data, and re-requests previously
loaded canned messages/ringtone after reconnecting. Hardware verification is
still required on the user's actual radio.

## Development

Use Node 24+, pnpm 12.22.0, and JDK 21 (JAVA_HOME). The Kotlin SDK is built by
`pnpm --filter haru-client-web build` / `dev` when its distribution is missing.
After editing Kotlin sources run `pnpm --filter @meshtastic/sdk-kmp build`.
Windows has a Gradle batch wrapper. Current generated protobuf files are tracked;
normal app builds do not need to regenerate them.

The Pages workflow uses upstream's JDK/Gradle setup and the `/Node-Configurator/`
router and asset base. The old PWA is retired by upstream's service-worker cleanup,
so a hard refresh may be needed when testing the migrated client.
