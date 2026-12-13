import { downloadAndroidPreset } from "@core/downloadPreset.ts";
import { Button } from "@components/UI/Button.tsx";
import { Checkbox } from "@components/UI/Checkbox/index.tsx";
import { useSettingsReadOnly } from "@components/Settings/SettingsReadOnly.tsx";
import { useMyNodeAsProto } from "@core/hooks/useNodesAsProto.ts";
import { useToast } from "@core/hooks/useToast.ts";
import {
  useCannedMessages,
  useRingtone,
  useConfigEditor,
  useConnectionProgress,
  useSignal,
} from "@core/kmp/hooks";
import { constantSignal } from "@core/kmp/signals.ts";
import {
  applyPreset,
  formatPresetValue,
  getPresetChanges,
  presetCatalog,
  type PresetContext,
} from "@core/presets.ts";
import { useState } from "react";

const EMPTY = constantSignal(undefined);

export const Presets = () => {
  const editor = useConfigEditor();
  const myNode = useMyNodeAsProto();
  const { phase } = useConnectionProgress();
  const readOnly = useSettingsReadOnly();
  const { toast } = useToast();
  const [presetId, setPresetId] = useState(presetCatalog[0]!.id);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [selectionEditor, setSelectionEditor] = useState(editor);
  if (selectionEditor !== editor) {
    setSelectionEditor(editor);
    setSelected(new Set());
  }
  useSignal(editor?.radio ?? EMPTY);
  useSignal(editor?.modules ?? EMPTY);
  useSignal(editor?.channels ?? EMPTY);
  useSignal(editor?.owner ?? EMPTY);
  const cannedMessages = useCannedMessages().value;
  const ringtone = useRingtone().value;
  useSignal(editor?.stagedAdminMessages ?? EMPTY);
  const context: PresetContext | undefined = editor
    ? { editor, myNode, messages: { cannedMessages, ringtone } }
    : undefined;
  const changes = getPresetChanges(presetId, context);
  const groups = Map.groupBy(changes, (change) => change.group);
  const canLoad = !!editor && phase === "configured" && !readOnly;
  const toggle = (id: string, checked: boolean) =>
    setSelected((previous) => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  const download = () => downloadAndroidPreset(presetId);
  const load = () => {
    if (!context || !canLoad || !selected.size) return;
    try {
      applyPreset(presetId, context, [...selected]);
      toast({
        title: "Selected preset settings loaded",
        description: `${selected.size} settings staged. Review your drafts, then use Save to send them to the node. Save also sends any other pending edits.`,
      });
      setSelected(new Set());
    } catch (error) {
      toast({
        title: "Preset could not be loaded",
        description: error instanceof Error ? error.message : String(error),
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <p>
        Only checked settings will be added to your draft. Unchecked settings
        and existing edits are preserved. Loading stages changes; Save sends all
        pending edits to the node.
      </p>
      <label className="flex flex-col gap-2 font-medium">
        Preset
        <select
          className="rounded-control border border-input bg-surface p-2 text-primary"
          value={presetId}
          onChange={(e) => {
            setPresetId(e.target.value);
            setSelected(new Set());
          }}
        >
          {presetCatalog.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name}
            </option>
          ))}
        </select>
      </label>
      <p className="text-help text-muted">
        {presetCatalog.find((preset) => preset.id === presetId)?.description}
      </p>
      {!canLoad && (
        <output>
          Connect and wait for settings to load before staging a preset. Managed
          radios are read-only.
        </output>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          disabled={!canLoad}
          onClick={() =>
            setSelected(
              new Set(
                changes
                  .filter((change) => change.available)
                  .map((change) => change.id),
              ),
            )
          }
        >
          Select all available
        </Button>
        <Button onClick={() => setSelected(new Set())}>Clear selection</Button>
        <span aria-live="polite">
          {selected.size} of {changes.length} selected
        </span>
      </div>
      <p className="text-help text-muted">
        LoRa and channel imports previously replaced full records. Their
        defaults are listed too: selecting a zero, empty list, or Off explicitly
        resets that field. Channel PSKs are shown in hexadecimal.
      </p>
      {[...groups].map(([group, entries]) => (
        <fieldset
          key={group}
          className="rounded-panel border border-subtle p-4"
        >
          <legend className="px-2 font-semibold">{group}</legend>
          <div className="flex flex-col gap-4">
            {entries.map((change) => (
              <div key={change.id} className="grid gap-1">
                <Checkbox
                  checked={selected.has(change.id)}
                  disabled={!canLoad || !change.available}
                  onChange={(checked) => toggle(change.id, checked)}
                >
                  {change.label}
                </Checkbox>
                <code className="ml-9 break-all text-meta text-muted">
                  {change.id}
                </code>
                <span className="ml-9 break-all text-help">
                  <span className="text-muted">
                    Current: {formatPresetValue(change.current, change.id)}
                  </span>{" "}
                  →{" "}
                  <strong>{formatPresetValue(change.value, change.id)}</strong>
                </span>
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <Button disabled={!canLoad || selected.size === 0} onClick={load}>
        Load {selected.size} selected settings into draft
      </Button>
      <div className="rounded-panel border border-subtle p-4">
        <p className="mb-3 text-help">
          Android .cfg downloads are complete profiles. Android controls which
          sections it imports; the field selections above apply only to this web
          client.
        </p>
        <Button onClick={download}>
          Download complete Android preset (.cfg)
        </Button>
      </div>
    </div>
  );
};
