import type { ComponentType } from "react";
import { create } from "zustand";
import type { Box } from "@/lib/flight";
import { prefersReducedMotion } from "@/lib/motion";
import type { Departure } from "./departure";

type OrderMomentStore = {
  // gather: the star leaves the button and becomes the logo. land: the logo joins the header of the confirmation.
  phase: "idle" | "gather" | "land" | "done";
  isHurried: boolean;
  from: Departure | null;
  View: ComponentType<{ from: Departure }> | null;
};

export const useOrderMoment = create<OrderMomentStore>(() => ({ phase: "idle", isHurried: false, from: null, View: null }));

// The veil in order-moment.css is opaque by then.
const COVERED_AFTER_MS = 240;

// A DOMRect keeps its values out of reach of a style prop.
const boxOf = (element: Element): Box => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

// While the keyboard or the address bar of a phone is moving, the window does not give the height of what is fixed to it.
function fixedScreen(): Box {
  const probe = document.createElement("div");
  probe.style.cssText = "position: fixed; inset: 0; visibility: hidden";
  document.body.append(probe);
  const box = boxOf(probe);
  probe.remove();
  return box;
}

function departFrom(button: Element, star: Element): Departure {
  const screen = fixedScreen();
  const inScreen = (box: Box): Box => ({ ...box, left: box.left - screen.left, top: box.top - screen.top });
  return { screen: inScreen(screen), button: inScreen(boxOf(button)), star: inScreen(boxOf(star)) };
}

/** Fetched as soon as the shopper fills the form in. If it is not there in time, the confirmation opens without it. */
export function prepareOrderMoment() {
  if (prefersReducedMotion()) return;
  import("./OrderMoment").then(
    ({ default: View }) => useOrderMoment.setState({ View }),
    () => useOrderMoment.setState({ View: null }),
  );
}

/** Covers the page, starting from its order button. Resolves once another page can take its place unseen. */
export async function coverPageFrom(button: Element | null | undefined): Promise<void> {
  const star = button?.querySelector(".order-star");
  if (!button || !star || !useOrderMoment.getState().View || prefersReducedMotion()) return;
  useOrderMoment.setState({ phase: "gather", isHurried: false, from: departFrom(button, star) });
  await new Promise((resolve) => setTimeout(resolve, COVERED_AFTER_MS));
}

export function endOrderMoment() {
  useOrderMoment.setState({ phase: "done", from: null });
}

/** The confirmation has finished coming in, or is being left: shown again, it is simply there. */
export function forgetOrderMoment() {
  if (useOrderMoment.getState().phase === "done") useOrderMoment.setState({ phase: "idle" });
}

/** The shopper has gone back before the end. */
export function cancelOrderMoment() {
  if (useOrderMoment.getState().phase !== "done") useOrderMoment.setState({ phase: "idle", from: null });
}
