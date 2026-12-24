import type { SizeAdvice } from "@/lib/size-check";
import type { Color } from "@/lib/types";

type Props = {
  advice: SizeAdvice;
  isAvailable: boolean;
  color: string;
  otherColors: Color[];
  onChoose: (size: string, color?: string) => void;
};

function reason({ basis, size, byHeight, byWeight }: SizeAdvice): string {
  if (basis === "both") return "Your recommended size";
  return `${byHeight} for your height, ${byWeight} for your weight. ${size} gives more room.`;
}

export default function SizeAnswer({ advice, isAvailable, color, otherColors, onChoose }: Props) {
  const { size } = advice;
  const soldOut = `${size} is sold out${color ? ` in ${color}` : ""}`;

  return (
    <>
      <div className="flex min-h-24 items-center gap-4 py-4">
        <span className="font-display-lg text-display-lg">{size}</span>
        <p>{reason(advice)}</p>
      </div>
      {!isAvailable && otherColors.length > 0 ? (
        <>
          <p className="pb-3">{soldOut}. Available in:</p>
          <div className="flex flex-wrap gap-2">
            {otherColors.map(({ name, hex }) => (
              <button
                key={name}
                type="button"
                onClick={() => onChoose(size, name)}
                className="flex h-11 items-center gap-2 rounded-DEFAULT border border-outline-variant px-3 transition-colors hover:border-primary active:bg-surface-container"
              >
                <span aria-hidden="true" className="size-5 rounded-full" style={{ backgroundColor: hex }} />
                {name}
              </button>
            ))}
          </div>
        </>
      ) : (
        <button
          type="button"
          disabled={!isAvailable}
          onClick={() => onChoose(size)}
          className="h-12 w-full rounded-DEFAULT bg-primary font-label-sm text-label-sm uppercase tracking-widest text-on-primary transition-transform duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-surface-container disabled:text-secondary disabled:active:scale-100"
        >
          {isAvailable ? `Choose size ${size}` : soldOut}
        </button>
      )}
    </>
  );
}
