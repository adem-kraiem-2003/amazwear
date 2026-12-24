import { useId, useState } from "react";
import { fromCm, parseMeasure, toCm, type Unit } from "@/lib/size-check";
import PhosphorIcon from "@/components/shared/PhosphorIcon";

type Props = {
  label: string;
  hint?: string;
  value: number | null;
  unit: Unit;
  // Where the buttons start when nothing has been typed yet.
  start: number;
  range: { min: number; max: number };
  onChange: (cm: number | null) => void;
};

const STEP: Record<Unit, number> = { cm: 1, in: 0.5 };

export default function MeasureInput({ label, hint, value, unit, start, range, onChange }: Props) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  const text = draft ?? (value === null ? "" : String(fromCm(value, unit)));

  const step = (direction: 1 | -1) => {
    const next = value === null ? start : toCm(fromCm(value, unit) + direction * STEP[unit], unit);
    setDraft(null);
    setRefused(false);
    onChange(Math.min(range.max, Math.max(range.min, next)));
  };

  const type = (typed: string) => {
    setDraft(typed);
    setRefused(false);
    onChange(parseMeasure(typed, unit, range));
  };

  const leave = () => {
    const valid = text.trim() === "" || value !== null;
    setRefused(!valid);
    if (valid) setDraft(null);
  };

  const button = "flex h-11 w-11 shrink-0 items-center justify-center text-primary transition-colors hover:bg-surface-container";
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block pb-1 text-sm text-primary">{label}, {unit}</label>
      <div className={`flex border bg-surface-container-lowest ${refused ? "border-error" : "border-outline-variant"}`}>
        <button type="button" aria-label={`${label}, less`} onClick={() => step(-1)} className={button}>
          <PhosphorIcon icon="remove" size={18} />
        </button>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={text}
          aria-invalid={refused}
          aria-describedby={hint || refused ? `${id}-help` : undefined}
          onChange={(event) => type(event.target.value)}
          onBlur={leave}
          className="h-11 w-full min-w-0 border-x border-outline-variant bg-transparent text-center text-base tabular-nums text-primary"
        />
        <button type="button" aria-label={`${label}, more`} onClick={() => step(1)} className={button}>
          <PhosphorIcon icon="add" size={18} />
        </button>
      </div>
      {(hint || refused) && (
        <p id={`${id}-help`} className={`pt-1 text-sm ${refused ? "text-error" : "text-secondary"}`}>
          {refused ? `Between ${fromCm(range.min, unit)} and ${fromCm(range.max, unit)} ${unit}.` : hint}
        </p>
      )}
    </div>
  );
}
