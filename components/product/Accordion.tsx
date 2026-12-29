"use client";

import { useId, useState, type ReactNode } from "react";
import Fold from "@/components/shared/Fold";
import PhosphorIcon from "@/components/shared/PhosphorIcon";

type Props = {
  title: string;
  isOpenAtFirst?: boolean;
  className: string;
  children: ReactNode;
};

export default function Accordion({ title, isOpenAtFirst = false, className, children }: Props) {
  const [isOpen, setIsOpen] = useState(isOpenAtFirst);
  const contentId = useId();

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen(!isOpen)}
        className="group flex w-full items-center justify-between py-4 text-left"
      >
        <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">{title}</span>
        <PhosphorIcon
          icon="add"
          size={20}
          className={`text-secondary transition-[rotate,color] duration-move group-hover:text-primary ${isOpen ? "rotate-45" : ""}`}
        />
      </button>
      <Fold id={contentId} open={isOpen}>{children}</Fold>
    </div>
  );
}
