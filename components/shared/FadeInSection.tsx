"use client";

import { motion } from "framer-motion";

type Props = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  once?: boolean;
};

export default function FadeInSection({ children, delay = 0, className = "", once = true }: Props) {
  // Reduced motion is handled in CSS: the server cannot know the setting, and branching here left the content hidden.
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay }}
      className={`motion-reduce:opacity-100! motion-reduce:transform-none! ${className}`}
    >
      {children}
    </motion.div>
  );
}
