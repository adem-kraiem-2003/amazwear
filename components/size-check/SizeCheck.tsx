"use client";

import { useCallback, useRef, useState } from "react";
import Fold from "@/components/shared/Fold";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { adviseSize } from "@/lib/size-check";
import BodyField from "./BodyField";
import { keepBody, recallBody, type Body } from "./bodyMemory";
import Mannequin from "./Mannequin";
import SizeAction from "./SizeAction";
import SizeAnswer from "./SizeAnswer";
import SizeTable from "./SizeTable";
import type { SizeCheckProps } from "./types";

type Props = SizeCheckProps & { onClose: () => void };

const HEIGHT = { min: 100, max: 230 };
const WEIGHT = { min: 30, max: 200 };

export default function SizeCheck({ guide, inStock, color, colorsWith, onChoose, onClose }: Props) {
  const [body, setBody] = useState<Body>(recallBody);
  const update = (change: Partial<Body>) => {
    const next = { ...body, ...change };
    setBody(next);
    keepBody(next);
  };

  // Without WebGL the panel is simply the two fields side by side.
  const [hasMannequin, setHasMannequin] = useState(true);
  const hideMannequin = useCallback(() => setHasMannequin(false), []);

  const { height, weight } = body;
  const isComplete = height !== null && weight !== null;
  const advice = isComplete ? adviseSize(guide.fit, height, weight) : null;
  // The size the button names, kept while it folds away.
  const [lastSize, setLastSize] = useState(advice?.size ?? "");
  if (advice && advice.size !== lastSize) setLastSize(advice.size);

  const weightInput = useRef<HTMLInputElement>(null);
  const action = useRef<HTMLDivElement>(null);
  // Leaving the field folds the phone's keyboard, so the answer and its button are in full view.
  const goToAnswer = () => {
    const button = advice && action.current?.querySelector<HTMLElement>("button:not([disabled])");
    if (button) button.focus();
    else weightInput.current?.blur();
  };

  return (
    <>
      <header className="flex shrink-0 items-center justify-between px-margin-mobile pt-2">
        <h2 className="font-headline-md text-headline-md text-primary">Size Check</h2>
        <button
          type="button"
          aria-label="Close size check"
          onClick={onClose}
          className="-mr-3 flex size-11 items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface-container hover:text-primary"
        >
          <PhosphorIcon icon="close" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto overscroll-contain px-margin-mobile pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {guide.fit.length > 0 && (
          <>
            <div className={hasMannequin ? "grid grid-cols-[minmax(0,1fr)_42%] gap-4" : ""}>
              <div>
                <div className={hasMannequin ? "grid gap-3" : "grid grid-cols-2 items-start gap-4"}>
                  <BodyField
                    label="Your height"
                    unit="cm"
                    value={height}
                    range={HEIGHT}
                    enterKey="next"
                    onChange={(value) => update({ height: value })}
                    onEnter={() => weightInput.current?.focus()}
                  />
                  <BodyField
                    label="Your weight"
                    unit="kg"
                    value={weight}
                    range={WEIGHT}
                    enterKey="done"
                    inputRef={weightInput}
                    onChange={(value) => update({ weight: value })}
                    onEnter={goToAnswer}
                  />
                </div>
                <div aria-live="polite" className="min-h-28 pt-5 font-body-md text-body-md text-primary">
                  {advice ? (
                    <SizeAnswer advice={advice} />
                  ) : (
                    <p className="text-secondary">
                      {isComplete
                        ? "We can't advise a size for these numbers. Compare with the table below."
                        : "Fill in both to see your size."}
                    </p>
                  )}
                </div>
              </div>
              {hasMannequin && <Mannequin height={height} weight={weight} onUnavailable={hideMannequin} />}
            </div>
            {/* The padding keeps the focus ring of its buttons inside the clipped edges. */}
            <div className="-mx-1">
              <Fold open={advice !== null}>
                <div className="px-1 pb-1">
                  {lastSize && (
                    <SizeAction
                      size={lastSize}
                      isAvailable={inStock.includes(lastSize)}
                      color={color}
                      otherColors={colorsWith(lastSize)}
                      containerRef={action}
                      onChoose={(size, otherColor) => {
                        onChoose(size, otherColor);
                        onClose();
                      }}
                    />
                  )}
                </div>
              </Fold>
            </div>
            {/* Open, the fold already holds 4 of these 24px. */}
            <div className={`transition-[height] duration-move ${advice ? "h-5" : "h-6"}`} />
          </>
        )}
        <SizeTable guide={guide} highlighted={advice?.size ?? ""} />
      </div>
    </>
  );
}
