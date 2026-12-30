"use client";

import { clockLabel } from "@/lib/sun";
import { BRAND } from "@/brand/brand";
import { choosePlazaHour, isHourChosen, usePlazaHour } from "./hour-store";

const QUARTER = 0.25;
const LAST_QUARTER = 23.75;

export default function HourSlider({ id }: { id: string }) {
  const hour = usePlazaHour();
  const isChosen = hour !== null && isHourChosen();
  const label = hour === null ? "" : clockLabel(hour);

  return (
    <div className="plaza-hour" data-ready={hour === null ? undefined : ""}>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-body-md text-body-md">
          Move the sun
        </label>
        <p className="flex items-baseline gap-4 font-body-md text-body-md">
          {isChosen && (
            <button type="button" className="hit-44 underline underline-offset-4" onClick={() => choosePlazaHour(null)}>
              Back to now
            </button>
          )}
          <span className="tabular-nums" aria-hidden="true">
            {isChosen ? label : `${label} in ${BRAND.place}`}
          </span>
        </p>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={LAST_QUARTER}
        step={QUARTER}
        value={hour ?? 0}
        disabled={hour === null}
        aria-valuetext={label}
        onChange={(event) => choosePlazaHour(Number(event.target.value))}
      />
    </div>
  );
}
