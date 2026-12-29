"use client";

import { useEffect, useRef } from "react";
import { forgetOrderMoment, useOrderMoment } from "@/components/order-moment/order-moment";

const ARRIVAL = { idle: undefined, gather: "wait", land: "play", done: "play" } as const;

/** Whether the confirmation comes out from under the star, or is simply there: reloaded, or with reduced motion. */
export function useArrival() {
  const phase = useOrderMoment((s) => s.phase);
  const isHurried = useOrderMoment((s) => s.isHurried);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // The button that had the focus is gone with its page. Of the two trees, only the one on screen can take it.
    heading.current?.focus({ preventScroll: true });
    return forgetOrderMoment;
  }, []);

  return { arrival: isHurried ? undefined : ARRIVAL[phase], heading };
}
