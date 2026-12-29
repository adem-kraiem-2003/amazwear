import type { Ref } from "react";
import { SOLID_BUTTON } from "@/components/shared/button-looks";
import type { Color } from "@/lib/types";

type Props = {
  size: string;
  isAvailable: boolean;
  color: string;
  otherColors: Color[];
  containerRef: Ref<HTMLDivElement>;
  onChoose: (size: string, color?: string) => void;
};

export default function SizeAction({ size, isAvailable, color, otherColors, containerRef, onChoose }: Props) {
  const soldOut = `${size} is sold out${color ? ` in ${color}` : ""}`;

  return (
    <div ref={containerRef} className="pt-5 font-body-md text-body-md text-primary">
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
          className={`w-full ${SOLID_BUTTON}`}
        >
          {isAvailable ? `Choose size ${size}` : soldOut}
        </button>
      )}
    </div>
  );
}
