import { useId } from "react";

type Color = { name: string; hex: string };

const RING =
  "before:absolute before:inset-0 before:rounded-full before:border before:border-primary before:scale-75 before:opacity-0 before:transition-[scale,opacity] hover:before:scale-100 hover:before:opacity-40 peer-checked:before:scale-100 peer-checked:before:opacity-100";

type Props = {
  colors: Color[];
  selectedColor: string;
  soldOut: string[];
  /** The pointer reaches a colour: its photo can start loading. */
  onAim?: (name: string) => void;
  onChange: (name: string) => void;
};

export default function ColorSelector({ colors, selectedColor, soldOut, onAim, onChange }: Props) {
  // The page renders a mobile and a desktop copy: each needs its own radio group.
  const groupId = useId();

  return (
    <div className="flex flex-col gap-3">
      <span className="font-label-sm text-label-sm uppercase text-secondary">
        Color: <span className="text-primary ml-1">{selectedColor}</span>
      </span>
      <div className="flex flex-wrap gap-3">
        {colors.map((c) => (
          <div key={c.name} className="relative">
            <input
              type="radio"
              name={`${groupId}-color`}
              id={`${groupId}-color-${c.name}`}
              value={c.name}
              checked={selectedColor === c.name}
              onChange={() => onChange(c.name)}
              className="peer sr-only"
            />
            <label
              htmlFor={`${groupId}-color-${c.name}`}
              onPointerEnter={() => onAim?.(c.name)}
              className={`hit-44 block size-8 rounded-full cursor-pointer p-[3px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${RING}`}
            >
              <span className="block w-full h-full rounded-full" style={{ backgroundColor: c.hex }} />
              {soldOut.includes(c.name) && (
                <span aria-hidden="true" className="absolute inset-x-[3px] top-1/2 h-0.5 -translate-y-1/2 -rotate-54 bg-white mix-blend-difference" />
              )}
              <span className="sr-only">
                {c.name}
                {soldOut.includes(c.name) ? " (sold out)" : ""}
              </span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
