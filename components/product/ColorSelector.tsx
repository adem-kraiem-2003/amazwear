import { useId } from "react";

type Color = { name: string; hex: string };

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
      <div className="flex gap-3">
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
              className="color-swatch hit-44 block w-8 h-8 rounded-full cursor-pointer border transition-transform hover:scale-110 flex items-center justify-center p-0.5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"
              style={{
                borderColor: selectedColor === c.name ? "#000000" : "transparent",
              }}
            >
              <span className="block w-full h-full rounded-full" style={{ backgroundColor: c.hex }} />
              {soldOut.includes(c.name) && (
                <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-0.5 -rotate-45 bg-white mix-blend-difference" />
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
