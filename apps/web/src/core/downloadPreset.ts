import { buildAndroidPresetDownload } from "./presets.ts";

export function downloadAndroidPreset(presetId: string): void {
  const file = buildAndroidPresetDownload(presetId);
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(file.bytes)], { type: file.mimeType }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = file.fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
