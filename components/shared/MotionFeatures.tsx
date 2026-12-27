"use client";

import { LazyMotion, domAnimation } from "framer-motion";

// The engine comes with the page: loaded apart, it doubled the blocking time of the product page.
export default function MotionFeatures({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
