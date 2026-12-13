import { Button } from "@components/UI/Button.tsx";
import { Input } from "@components/UI/Input.tsx";
import { CANNED_MESSAGES_MAX_BYTES } from "@core/constants.ts";
import { useSettingsReadOnly } from "@components/Settings/SettingsReadOnly.tsx";

export const CannedMessageRows = ({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) => {
  const readOnly = useSettingsReadOnly();
  const rows = value.split("|");
  const update = (next: string[]) => {
    const text = next.join("|");
    if (new TextEncoder().encode(text).length <= CANNED_MESSAGES_MAX_BYTES)
      onChange(text);
  };
  return (
    <fieldset
      disabled={disabled || readOnly}
      className="flex flex-col gap-3 rounded-panel border border-subtle p-4"
    >
      <legend className="px-2 font-semibold">Canned message editor</legend>
      <p className="text-help text-muted">
        {new TextEncoder().encode(value).length} / {CANNED_MESSAGES_MAX_BYTES}{" "}
        bytes. Each row is one canned message; changes use the normal Save
        button.
      </p>
      {rows.map((row, index) => (
        <div key={index} className="flex gap-2">
          <Input
            aria-label={`Canned message ${index + 1}`}
            value={row}
            onChange={(event) =>
              update(
                rows.map((old, i) =>
                  i === index ? event.target.value.replaceAll("|", "") : old,
                ),
              )
            }
          />
          <Button
            variant="secondary"
            aria-label={`Remove canned message ${index + 1}`}
            onClick={() => update(rows.filter((_, i) => i !== index))}
          >
            Remove
          </Button>
        </div>
      ))}
      <Button variant="secondary" onClick={() => update([...rows, ""])}>
        Add message
      </Button>
    </fieldset>
  );
};
