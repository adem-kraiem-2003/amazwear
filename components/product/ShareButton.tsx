"use client";

import { useState } from "react";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { shareLink } from "@/lib/share";

const MESSAGE_DURATION_MS = 2500;

function copyThroughSelection(text: string): boolean {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  return copied;
}

export default function ShareButton({ name }: { name: string }) {
  const [message, setMessage] = useState("");

  const handleClick = async () => {
    // Instagram and Facebook add tracking to the address: share the product page alone.
    const url = window.location.origin + window.location.pathname;
    const outcome = await shareLink(
      { title: name, url },
      {
        share: navigator.share?.bind(navigator),
        copy: navigator.clipboard?.writeText.bind(navigator.clipboard),
        legacyCopy: copyThroughSelection,
      }
    );
    if (outcome !== "copied" && outcome !== "failed") return;
    setMessage(outcome === "copied" ? "Link copied" : "Could not copy the link");
    setTimeout(() => setMessage(""), MESSAGE_DURATION_MS);
  };

  return (
    <div className="flex items-center gap-2 shrink-0">
      <span role="status" className="font-label-sm text-label-sm text-secondary">
        {message && <span className="appear">{message}</span>}
      </span>
      <button
        type="button"
        aria-label="Share this product"
        onClick={handleClick}
        className="hit-44 p-2 -mr-2 text-secondary hover:text-primary transition-[color,scale] active:scale-90"
      >
        <PhosphorIcon icon="share" />
      </button>
    </div>
  );
}
