import { useId } from "react";

type Props = {
  sizes: string[];
  inStock: string[];
  selectedSize: string;
  onChange: (size: string) => void;
  onSizeCheck?: () => void;
};

export default function SizeSelector({ sizes, inStock, selectedSize, onChange, onSizeCheck }: Props) {
  // The page renders a mobile and a desktop copy: each needs its own radio group.
  const groupId = useId();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm uppercase text-secondary">Size</span>
        {onSizeCheck && (
          <button
            type="button"
            onClick={onSizeCheck}
            className="-my-3 min-h-11 font-body-md text-body-md text-primary underline underline-offset-4 decoration-outline-variant hover:decoration-primary transition-colors"
          >
            Size Check
          </button>
        )}
      </div>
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
                className={`size-swatch block w-full py-3 text-center border font-body-md text-body-md transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${look}`}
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
