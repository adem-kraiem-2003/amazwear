"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { noteCardPhoto } from "@/lib/card-photo";
import { useLook } from "./look-store";

/** The colour on screen, inside a sentence. */
export function LookName({ first }: { first: string }) {
  return (useLook() ?? first).toLowerCase();
}

type LinkProps = ComponentProps<typeof Link> & {
  product: { id: string; photos: Record<string, string> };
};

/** Opens the product on the colour the visitor went to. */
export function LookLink({ product, ...link }: LinkProps) {
  const look = useLook();
  return <Link {...link} onNavigate={() => look && noteCardPhoto(product.id, product.photos[look], true)} />;
}
