import { useMemo } from "react";
import {
  chestRooms, describeGap, formatMeasure, garmentWords, matchKeys, MATCH_HINTS, MEASURES, valuesOf, type OwnedMatch,
} from "@/lib/size-check";
import type { SizeGuide } from "@/lib/types";
import { hoodieShapes } from "./hoodieShapes";
import MeasureInput from "./MeasureInput";
import OwnedComparison from "./OwnedComparison";
import type { Remembered } from "./remembered";
import UnitToggle from "./UnitToggle";

export type Method = "owned" | "chest";

type Props = {
  guide: SizeGuide;
  method: Method;
  mine: Remembered;
  match: OwnedMatch | null;
  found: string;
  onMethod: (method: Method) => void;
  onChange: (change: Partial<Remembered>) => void;
};

const GARMENT_RANGE = { min: 20, max: 200 };
const CHEST_RANGE = { min: 50, max: 200 };
const CHEST_START = 100;

function matchSentence(match: OwnedMatch): string {
  if (!match.close) return `None of our sizes is close to yours. The nearest is ${match.size}.`;
  if (match.between) return `Between ${match.between.join(" and ")}. ${match.size} is nearer in length.`;
  return "The closest to yours.";
}

function Answer({ size, children }: { size: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 py-2">
      <span className="font-display-lg text-display-lg text-primary">{size || "–"}</span>
      <p className="font-body-md text-body-md text-primary">{children}</p>
    </div>
  );
}

export default function FindMySize({ guide, method, mine, match, found, onMethod, onChange }: Props) {
  const keys = matchKeys(guide);
  const shapes = useMemo(() => hoodieShapes(guide), [guide]);
  const middle = valuesOf(guide, guide.sizes[Math.floor((guide.sizes.length - 1) / 2)].size);
  const words = garmentWords(guide.garment);
  const methods: { id: Method; label: string }[] = [
    { id: "owned", label: `With ${words.mine} I own` },
    { id: "chest", label: "With my chest" },
  ];
  const { chest, length } = mine.owned;

  return (
    <div className="flex flex-col gap-4">
      {keys && guide.chestRoom && (
        <div role="group" aria-label="Method" className="grid grid-cols-2 border border-outline-variant bg-surface-container-lowest">
          {methods.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={method === id}
              onClick={() => onMethod(id)}
              className={`min-h-12 px-2 text-[15px] transition-colors ${method === id ? "bg-primary text-on-primary" : "text-primary"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-start justify-between gap-4">
        <p className="font-body-md text-body-md text-secondary">
          {method === "owned"
            ? `Take ${words.mine} that fit${words.it === "them" ? "" : "s"} you well, lay ${words.it} flat and measure ${words.it}.`
            : "Measure around the fullest part of your chest, tape level, over a T-shirt."}
        </p>
        <UnitToggle unit={mine.unit} onChange={(unit) => onChange({ unit })} className="shrink-0" />
      </div>

      {method === "owned" && keys && (
        <>
          <div className="grid grid-cols-2 items-start gap-4">
            {keys.map((key) => (
              <MeasureInput
                key={key}
                label={MEASURES[key].name}
                hint={MATCH_HINTS[key]}
                value={mine.owned[key] ?? null}
                unit={mine.unit}
                start={middle[key]}
                range={GARMENT_RANGE}
                onChange={(cm) => onChange({ owned: { ...mine.owned, [key]: cm } })}
              />
            ))}
          </div>
          <div aria-live="polite">
            {match && (
              <Answer size={found}>
                {matchSentence(match)}
                <strong className="block font-semibold">{describeGap(guide, match.size, mine.owned, mine.unit)}</strong>
              </Answer>
            )}
          </div>
          {match && shapes && chest && length && (
            <OwnedComparison shapes={shapes} size={match.size} chest={chest} length={length} />
          )}
        </>
      )}

      {method === "chest" && (
        <>
          <MeasureInput
            label="Around my chest"
            value={mine.body}
            unit={mine.unit}
            start={CHEST_START}
            range={CHEST_RANGE}
            onChange={(body) => onChange({ body })}
          />
          <div aria-live="polite">
            {mine.body !== null && (
              <>
                <Answer size={found}>
                  {found ? "Gives you the room it was cut for." : "None of our sizes gives you the room it was cut for."}
                </Answer>
                <ul>
                  {chestRooms(guide, mine.body).map(({ size, room }) => (
                    <li key={size} className={`flex justify-between border-b border-outline-variant py-2 text-primary ${size === found ? "font-semibold" : ""}`}>
                      <span>{size}</span>
                      <span className="tabular-nums">{room <= 0 ? "Too small" : `${formatMeasure(room, mine.unit)} of room`}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
