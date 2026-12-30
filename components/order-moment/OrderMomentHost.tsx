"use client";

import { Component, type ReactNode } from "react";
import { endOrderMoment, useOrderMoment } from "./order-moment";

/** The order is placed by now: if the animation breaks, the confirmation shows without it. */
class AnimationGuard extends Component<{ children: ReactNode }, { isBroken: boolean }> {
  state = { isBroken: false };

  static getDerivedStateFromError() {
    return { isBroken: true };
  }

  componentDidCatch() {
    endOrderMoment();
  }

  render() {
    return this.state.isBroken ? null : this.props.children;
  }
}

/** In the root layout, so that the star crosses the change of page. Empty until an order is confirmed. */
export default function OrderMomentHost() {
  const { phase, from, View } = useOrderMoment();
  const isPlaying = phase === "gather" || phase === "land";
  if (!isPlaying || !from || !View) return null;

  return (
    <AnimationGuard>
      <View from={from} />
    </AnimationGuard>
  );
}
