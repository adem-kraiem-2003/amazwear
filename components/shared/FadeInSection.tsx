"use client";

import { useEffect, useRef, useState } from "react";
import { keepShown, revealInView, revealStyle } from "./reveal";

type Props = {
  children: React.ReactNode;
  delay?: number;
  isFirstScreen?: boolean;
  /** In place at once, without an entrance. */
  isStill?: boolean;
};

export default function FadeInSection({ children, delay = 0, isFirstScreen = false, isStill = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // Frozen at mount: a new position in the list must not hide a card already shown.
  const [isWaiting] = useState(!isFirstScreen && !isStill);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const stopKeeping = keepShown(element);
    const stopWatching = isWaiting ? revealInView(element) : undefined;
    return () => {
      stopKeeping();
      stopWatching?.();
    };
  }, [isWaiting]);

  return (
    <div ref={ref} className={isStill ? "" : "reveal"} style={revealStyle(delay)} data-reveal={isWaiting ? "wait" : undefined}>
      {children}
    </div>
  );
}
