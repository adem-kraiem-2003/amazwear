import { useMemo, useState } from "react";
import { formatMeasure, fromCm, MEASURES, valuesOf, type Unit } from "@/lib/size-check";
import type { SizeGuide } from "@/lib/types";
import { hoodieShapes } from "./hoodieShapes";
import MeasuredHoodie from "./MeasuredHoodie";
import UnitToggle from "./UnitToggle";

type Props = {
  guide: SizeGuide;
  size: string;
  inStock: string[];
  unit: Unit;
  onSize: (size: string) => void;
  onUnit: (unit: Unit) => void;
};

export default function MeasurementsView({ guide, size, inStock, unit, onSize, onUnit }: Props) {
  const [measure, setMeasure] = useState(guide.measures[0]);
  const [tableOpen, setTableOpen] = useState(false);
  const shapes = useMemo(() => hoodieShapes(guide), [guide]);
  const values = valuesOf(guide, size);

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Size shown" className="grid grid-cols-[repeat(auto-fit,minmax(52px,1fr))] gap-2">
        {guide.sizes.map((entry) => {
          const soldOut = !inStock.includes(entry.size);
          const shown = entry.size === size;
          return (
            <button
              key={entry.size}
              type="button"
              aria-pressed={shown}
              onClick={() => onSize(entry.size)}
              className={`min-h-12 border font-body-md text-body-md transition-colors ${soldOut ? "line-through" : ""} ${
                shown ? "border-primary bg-primary text-on-primary" : `border-outline-variant hover:border-primary ${soldOut ? "text-outline" : "text-primary"}`
              }`}
            >
              {entry.size}
              {soldOut && <span className="sr-only"> (sold out)</span>}
            </button>
          );
        })}
      </div>

      {shapes ? (
        <div className="relative">
          <MeasuredHoodie guide={guide} shapes={shapes} size={size} measure={measure} unit={unit} onMeasure={setMeasure} />
          <UnitToggle unit={unit} onChange={onUnit} className="absolute top-2 right-2" />
        </div>
      ) : (
        <UnitToggle unit={unit} onChange={onUnit} className="self-end" />
      )}

      <ul>
        {guide.measures.map((key) => (
          <li key={key} className="border-b border-outline-variant">
            <button
              type="button"
              aria-pressed={key === measure}
              onClick={() => setMeasure(key)}
              className="flex min-h-12 w-full items-center justify-between gap-4 text-left font-body-md text-body-md text-primary"
            >
              <span className={key === measure ? "font-semibold" : ""}>{MEASURES[key].name}</span>
              <span className="font-medium tabular-nums">{values[key] ? formatMeasure(values[key], unit) : "–"}</span>
            </button>
            {key === measure && <p className="max-w-[46ch] pb-3 text-sm text-secondary">{MEASURES[key].how}</p>}
          </li>
        ))}
      </ul>
      {guide.tolerance !== null && (
        <p className="text-sm text-secondary">Each piece can differ by up to {formatMeasure(guide.tolerance, unit)}.</p>
      )}

      <button
        type="button"
        aria-expanded={tableOpen}
        onClick={() => setTableOpen((open) => !open)}
        className="min-h-11 self-start font-body-md text-body-md text-primary underline underline-offset-4"
      >
        {tableOpen ? "Hide the table" : "See all sizes in a table"}
      </button>
      {tableOpen && (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm tabular-nums">
            <caption className="sr-only">Garment measurements for every size, in {unit === "cm" ? "centimetres" : "inches"}</caption>
            <thead>
              <tr className="border-b border-outline-variant text-secondary">
                <th scope="col" className="py-3 pr-2 text-left font-semibold">Size</th>
                {guide.measures.map((key) => (
                  <th key={key} scope="col" className="px-2 py-3 font-semibold">{MEASURES[key].name.replace(/ (width|length)$/, "")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {guide.sizes.map((entry) => (
                <tr key={entry.size} className={`border-b border-outline-variant ${entry.size === size ? "bg-surface-container font-semibold" : ""}`}>
                  <th scope="row" className="py-3 pr-2 pl-1 text-left font-semibold">{entry.size}</th>
                  {guide.measures.map((key) => (
                    <td key={key} className="px-2 py-3">{entry.values[key] ? fromCm(entry.values[key], unit) : "–"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
