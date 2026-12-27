"use client";

import { useEffect, useRef, useState } from "react";
import { keepShown, revealStyle, watchReveal } from "./reveal";

type Props = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  once?: boolean;
  isFirstScreen?: boolean;
};

export default function FadeInSection({ children, delay = 0, className = "", once = true, isFirstScreen = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // Frozen at mount: the observer owns the attribute afterwards, and a new position in the list must not hide the card.
  const [initialState] = useState(isFirstScreen ? undefined : "wait");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const stopKeeping = keepShown(element);
    const stopWatching = watchReveal(element, once);
    return () => {
      stopKeeping();
      stopWatching();
    };
  }, [once]);

  return (
    <div ref={ref} className={`reveal ${className}`} style={revealStyle(delay)} data-reveal={initialState}>
      {children}
    </div>
  );
}
