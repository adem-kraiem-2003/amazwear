"use client";

import { useRef, useState } from "react";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { adviseSize } from "@/lib/size-check";
import BodyField from "./BodyField";
import { keepBody, recallBody, type Body } from "./bodyMemory";
import SizeAnswer from "./SizeAnswer";
import SizeTable from "./SizeTable";
import type { SizeCheckProps } from "./types";

type Props = SizeCheckProps & { titleId: string; onClose: () => void };

const HEIGHT = { min: 100, max: 230 };
const WEIGHT = { min: 30, max: 200 };

export default function SizeCheck({ guide, inStock, color, colorsWith, onChoose, titleId, onClose }: Props) {
  const [body, setBody] = useState<Body>(recallBody);
  const update = (change: Partial<Body>) => {
    const next = { ...body, ...change };
    setBody(next);
    keepBody(next);
  };

  const { height, weight } = body;
  const isComplete = height !== null && weight !== null;
  const advice = isComplete ? adviseSize(guide.fit, height, weight) : null;

  const weightInput = useRef<HTMLInputElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  // Leaving the field folds the phone's keyboard, so the answer and its button are in full view.
  const goToAnswer = () => {
    const action = answer.current?.querySelector<HTMLElement>("button:not([disabled])");
    if (action) action.focus();
    else weightInput.current?.blur();
  };

  return (
    <>
      <header className="flex shrink-0 items-center justify-between px-margin-mobile pt-2">
        <h2 id={titleId} className="font-headline-md text-headline-md text-primary">Size Check</h2>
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
            <div className="grid grid-cols-2 items-start gap-4">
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
            <div ref={answer} aria-live="polite" className="pb-6 font-body-md text-body-md text-primary">
              {advice ? (
                <SizeAnswer
                  advice={advice}
                  isAvailable={inStock.includes(advice.size)}
                  color={color}
                  otherColors={colorsWith(advice.size)}
                  onChoose={(size, otherColor) => {
                    onChoose(size, otherColor);
                    onClose();
                  }}
                />
              ) : (
                <p className="pt-5 text-secondary">
                  {isComplete
                    ? "We can't advise a size for these numbers. Compare with the table below."
                    : "Fill in both to see your size."}
                </p>
              )}
            </div>
          </>
        )}
        <SizeTable guide={guide} highlighted={advice?.size ?? ""} />
      </div>
    </>
  );
}
