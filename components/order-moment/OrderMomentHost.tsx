"use client";

import { useOrderMoment } from "./order-moment";

/** In the root layout, so that the star crosses the change of page. Empty until an order is confirmed. */
export default function OrderMomentHost() {
  const { phase, from, View } = useOrderMoment();
  const isPlaying = phase === "gather" || phase === "land";
  return isPlaying && from && View ? <View from={from} /> : null;
}
