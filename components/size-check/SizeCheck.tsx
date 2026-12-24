"use client";

import { useState } from "react";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { adviseSize, type SizeAdvice } from "@/lib/size-check";
import BodyField from "./BodyField";
import { keepBody, recallBody, type Body } from "./bodyMemory";
import SizeTable from "./SizeTable";
import type { SizeCheckProps } from "./types";

type Props = SizeCheckProps & { titleId: string; onClose: () => void };

const HEIGHT = { min: 100, max: 230 };
const WEIGHT = { min: 30, max: 200 };

function reason({ basis, size, byHeight, byWeight }: SizeAdvice): string {
  if (basis === "split") return `${byHeight} for your height, ${byWeight} for your weight. ${size} gives more room.`;
  if (basis === "both") return "Your recommended size";
  return `Your recommended size, based on ${basis} only`;
}

export default function SizeCheck({ guide, inStock, color, onChoose, titleId, onClose }: Props) {
  const [body, setBody] = useState<Body>(recallBody);
  const update = (change: Partial<Body>) => {
    const next = { ...body, ...change };
    setBody(next);
    keepBody(next);
  };

  const { height, weight } = body;
  const isComplete = height !== null && weight !== null;
  const advice = isComplete ? adviseSize(guide.fit, height, weight) : null;
  const isAvailable = advice !== null && inStock.includes(advice.size);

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

      <div className="flex-1 overflow-y-auto overscroll-contain px-margin-mobile pt-3 pb-6">
        {guide.fit.length > 0 && (
          <>
            <div className="grid grid-cols-2 items-start gap-4">
              <BodyField label="Your height" unit="cm" value={height} range={HEIGHT} onChange={(value) => update({ height: value })} />
              <BodyField label="Your weight" unit="kg" value={weight} range={WEIGHT} onChange={(value) => update({ weight: value })} />
            </div>
            <div aria-live="polite" className="flex min-h-24 items-center gap-4 py-4 font-body-md text-body-md text-primary">
              {advice ? (
                <>
                  <span className="font-display-lg text-display-lg">{advice.size}</span>
                  <p>{reason(advice)}</p>
                </>
              ) : (
                <p className="text-secondary">
                  {isComplete ? "No size matches. Compare with the table below." : "Fill in both to see your size."}
                </p>
              )}
            </div>
          </>
        )}
        <SizeTable guide={guide} highlighted={advice?.size ?? ""} />
      </div>

      {advice && (
        <footer className="shrink-0 px-margin-mobile pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => {
              onChoose(advice.size);
              onClose();
            }}
            className="h-12 w-full rounded-DEFAULT bg-primary font-label-sm text-label-sm uppercase tracking-widest text-on-primary transition-transform duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-surface-container disabled:text-secondary disabled:active:scale-100"
          >
            {isAvailable ? `Choose size ${advice.size}` : `${advice.size} is sold out${color ? ` in ${color}` : ""}`}
          </button>
        </footer>
      )}
    </>
  );
}
