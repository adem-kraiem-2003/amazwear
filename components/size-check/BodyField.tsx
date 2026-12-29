import { useId, useState, type Ref } from "react";
import Fold from "@/components/shared/Fold";
import { parseNumber } from "@/lib/size-check";

type Props = {
  label: string;
  unit: string;
  value: number | null;
  range: { min: number; max: number };
  enterKey: "next" | "done";
  inputRef?: Ref<HTMLInputElement>;
  onChange: (value: number | null) => void;
  onEnter: () => void;
};

export default function BodyField({ label, unit, value, range, enterKey, inputRef, onChange, onEnter }: Props) {
  const id = useId();
  const [text, setText] = useState(value === null ? "" : String(value));
  const [refused, setRefused] = useState(false);

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block pb-2 font-body-md text-body-md text-primary">{label}</label>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          enterKeyHint={enterKey}
          autoComplete="off"
          value={text}
          aria-invalid={refused}
          aria-describedby={refused ? `${id}-help` : `${id}-unit`}
          onChange={(event) => {
            setText(event.target.value);
            setRefused(false);
            onChange(parseNumber(event.target.value, range));
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            onEnter();
          }}
          onBlur={() => setRefused(text.trim() !== "" && value === null)}
          className={`h-14 w-full rounded-DEFAULT border bg-surface-container-lowest pr-12 pl-4 text-xl tabular-nums text-primary ${
            refused ? "border-error" : "border-outline-variant"
          }`}
        />
        <span id={`${id}-unit`} className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-secondary">{unit}</span>
      </div>
      <Fold open={refused}>
        <p id={`${id}-help`} className="pt-1 text-sm text-error">Between {range.min} and {range.max} {unit}</p>
      </Fold>
    </div>
  );
}
