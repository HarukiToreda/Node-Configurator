# Upstream update — December 13, 2026

Haru Client is based on Meshtastic web `f181d3ffb60f1119f9318f9421daa5af3d56aa68`
(main, December 10, 2026): https://github.com/meshtastic/web/commit/f181d3ffb60f1119f9318f9421daa5af3d56aa68

The original local checkout is preserved on `backup/pre-upstream-2026-12-13`.
The update adopts upstream's Kotlin browser SDK, current protobufs, new shell,
settings, messaging, connection recovery, and storage. Haru features are ported
on top: four selective presets and Android downloads, raw ANSI serial logs,
waypoint editor/list and geofence overlays, split panes, time sync, timezone
choices, display toggles, canned-message rows, ringtone preview, unrestricted
ADC multiplier override, branding, and GitHub Pages subpath deployment.

## Preset safety

See [PRESETS.md](PRESETS.md) for every selectable field. No field is checked by
default. Selection is validated completely before staging. Only selected scalar
fields are merged into the current editor records; unrelated settings and drafts
are preserved. Channels other than the imported slot are retained. Unknown or
unloaded fields fail without staging any selection. Save sends all pending drafts.

The Android files remain full DeviceProfile exports, with Android's section-level
import semantics. They do not support the web client's field selection.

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
