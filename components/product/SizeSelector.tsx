import { useId } from "react";

type Props = {
  sizes: string[];
  inStock: string[];
  selectedSize: string;
  onChange: (size: string) => void;
};

export default function SizeSelector({ sizes, inStock, selectedSize, onChange }: Props) {
  // The page renders a mobile and a desktop copy: each needs its own radio group.
  const groupId = useId();

  return (
    <div className="flex flex-col gap-3">
      <span className="font-label-sm text-label-sm uppercase text-secondary">Size</span>
      <div className="grid grid-cols-4 gap-3">
        {sizes.map((s) => {
          const soldOut = !inStock.includes(s);
          const look = soldOut
            ? "border-outline-variant text-outline line-through cursor-not-allowed"
            : selectedSize === s
              ? "border-primary bg-primary text-on-primary cursor-pointer"
              : "border-outline-variant text-primary hover:border-primary cursor-pointer";
          return (
            <div key={s}>
              <input
                type="radio"
                name={`${groupId}-size`}
                id={`${groupId}-size-${s}`}
                value={s}
                checked={selectedSize === s}
                disabled={soldOut}
                onChange={() => onChange(s)}
                className="peer sr-only"
              />
              <label
                htmlFor={`${groupId}-size-${s}`}
                className={`size-swatch block w-full py-3 text-center border font-body-md text-body-md transition-colors ${look}`}
              >
                {s}
                {soldOut && <span className="sr-only"> (sold out)</span>}
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}
