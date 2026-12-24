"use client";

import { useState } from "react";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { closestToOwned, matchKeys, sizeForChest } from "@/lib/size-check";
import FindMySize, { type Method } from "./FindMySize";
import MeasurementsView from "./MeasurementsView";
import { recall, remember, type Remembered } from "./remembered";
import type { SizeCheckProps } from "./types";

type Props = SizeCheckProps & { titleId: string; onClose: () => void };
type View = "measurements" | "find";

const VIEWS: { id: View; label: string }[] = [
  { id: "measurements", label: "Measurements" },
  { id: "find", label: "Find my size" },
];

export default function SizeCheck({ guide, selectedSize, inStock, color, onChoose, titleId, onClose }: Props) {
  const sizes = guide.sizes.map((entry) => entry.size);
  const [view, setView] = useState<View>("measurements");
  const [shownSize, setShownSize] = useState(() =>
    sizes.includes(selectedSize) ? selectedSize : sizes[Math.floor((sizes.length - 1) / 2)],
  );
  const [mine, setMine] = useState<Remembered>(recall);
  const [method, setMethod] = useState<Method>(matchKeys(guide) ? "owned" : "chest");

  const canFind = Boolean(matchKeys(guide) || guide.chestRoom);
  const update = (change: Partial<Remembered>) => {
    const next = { ...mine, ...change };
    setMine(next);
    remember(next);
  };

  const match = closestToOwned(guide, mine.owned);
  const found = method === "owned" ? (match?.close ? match.size : "") : mine.body ? sizeForChest(guide, mine.body) : "";
  const candidate = view === "measurements" ? shownSize : found;
  const available = inStock.includes(candidate);

  const action = !candidate
    ? "No size to choose yet"
    : available
      ? `Choose size ${candidate}`
      : `${candidate} is sold out${color ? ` in ${color}` : ""}`;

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

      {canFind && (
        <div role="group" aria-label="View" className="flex shrink-0 gap-6 border-b border-outline-variant px-margin-mobile">
          {VIEWS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`-mb-px min-h-11 border-b-2 font-body-md text-body-md transition-colors ${
                view === id ? "border-primary text-primary" : "border-transparent text-secondary hover:text-primary"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto overscroll-contain px-margin-mobile pt-4 pb-6">
        {view === "measurements" ? (
          <MeasurementsView
            guide={guide}
            size={shownSize}
            inStock={inStock}
            unit={mine.unit}
            onSize={setShownSize}
            onUnit={(unit) => update({ unit })}
          />
        ) : (
          <FindMySize
            guide={guide}
            method={method}
            mine={mine}
            match={match}
            found={found}
            onMethod={setMethod}
            onChange={update}
          />
        )}
      </div>

      <footer className="shrink-0 border-t border-outline-variant bg-background px-margin-mobile pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={!available}
          onClick={() => {
            onChoose(candidate);
            onClose();
          }}
          className="h-12 w-full rounded-DEFAULT bg-primary font-label-sm text-label-sm uppercase tracking-widest text-on-primary transition-transform duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-surface-container disabled:text-secondary disabled:active:scale-100"
        >
          {action}
        </button>
      </footer>
    </>
  );
}
