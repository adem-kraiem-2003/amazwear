import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { blend, type HoodieShape } from "@/lib/garment-shape";

// The drawing grows or shrinks to the new size, which shows the difference better than a cut.
export function useMorphedShape(target: HoodieShape): HoodieShape {
  const [shape, setShape] = useState(target);
  const current = useRef(target);
  const still = useReducedMotion();

  useEffect(() => {
    const from = current.current;
    const controls = animate(0, 1, {
      duration: still ? 0 : 0.35,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (share) => {
        current.current = blend(from, target, share);
        setShape(current.current);
      },
    });
    return () => controls.stop();
  }, [target, still]);

  return shape;
}
