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
        <p className="font-body-md text-body-md">
          <label htmlFor={id}>{isChosen ? "Light at" : `Light in ${BRAND.place}, now`}</label>{" "}
          <span className="tabular-nums" aria-hidden="true">
            {label}
          </span>
        </p>
        {isChosen && (
          <button type="button" className="hit-44 font-body-md text-body-md underline underline-offset-4" onClick={() => choosePlazaHour(null)}>
            Back to now
          </button>
        )}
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
