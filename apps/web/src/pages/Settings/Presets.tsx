import { Button } from "@components/UI/Button.tsx";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@components/UI/Dialog.tsx";
import { useSettingsReadOnly } from "@components/Settings/SettingsReadOnly.tsx";
import { downloadAndroidPreset } from "@core/downloadPreset.ts";
import { useMyNodeAsProto } from "@core/hooks/useNodesAsProto.ts";
import { useToast } from "@core/hooks/useToast.ts";
import { useConfigEditor, useConnectionProgress } from "@core/kmp/hooks";
import { applyPreset, presetCatalog } from "@core/presets.ts";
import { useState } from "react";

export const Presets = ({ onApplied }: { onApplied?: () => void }) => {
  const editor = useConfigEditor();
  const myNode = useMyNodeAsProto();
  const { phase } = useConnectionProgress();
  const readOnly = useSettingsReadOnly();
  const { toast } = useToast();
  const [presetId, setPresetId] = useState(presetCatalog[0]!.id);
  const preset = presetCatalog.find((preset) => preset.id === presetId)!;
  const canApply = !!editor && phase === "configured" && !readOnly;

  const apply = () => {
    if (!editor || !canApply) return;
    try {
      applyPreset(presetId, { editor, myNode });
      onApplied?.();
      toast({
        title: `${preset.name} applied`,
        description:
          "Review the values on the Device, Module, LoRa, Channels, and User tabs. Save sends all pending changes to the node.",
      });
    } catch (error) {
      toast({
        title: "Preset could not be applied",
        description: error instanceof Error ? error.message : String(error),
      });
    }
  };

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <p>
        Apply a preset, then review its settings on their normal tabs. The
        transmit settings and Ignore MQTT setting are preserved. Every preset
        sets Long Turbo and primary-channel position precision to within 150
        feet / 50 meters. All other channel settings are preserved.
      </p>
      <label className="flex flex-col gap-2 font-medium">
        Preset
        <select
          className="rounded-control border border-input bg-surface p-2 text-primary"
          value={presetId}
          onChange={(event) => setPresetId(event.target.value)}
        >
          {presetCatalog.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name}
            </option>
          ))}
        </select>
      </label>
      <p className="text-help text-secondary">{preset.description}</p>
      <Button className="self-start" disabled={!canApply} onClick={apply}>
        Apply preset
      </Button>
      {!canApply && (
        <output>
          Connect a radio and wait for its settings to load before applying a
          preset. Managed radios are read-only.
        </output>
      )}
      <p className="text-help text-muted">
        Applying updates the draft immediately. Save sends the draft to the
        radio; Reset discards it.
      </p>
      <details className="rounded-panel border border-subtle p-4">
        <summary className="cursor-pointer font-medium">
          Android preset download
        </summary>
        <p className="my-3 text-help text-muted">
          Android imports whole sections rather than individual fields. LoRa
          settings are excluded from these files to preserve the existing modem
          preset and transmission settings. Use the web client to apply the
          region while preserving other radio values.
        </p>
        <Button onClick={() => downloadAndroidPreset(presetId)}>
          Download Android preset (.cfg)
        </Button>
      </details>
    </div>
  );
};

export const PresetDialog = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogTitle>Apply a preset</DialogTitle>
      <DialogDescription>
        Choose a preset to load its settings into the normal tabs. Save sends
        them to your device.
      </DialogDescription>
      <DialogClose />
      <Presets onApplied={() => onOpenChange(false)} />
    </DialogContent>
  </Dialog>
);
