"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { endPageChange } from "@/lib/page-change";

/** Ends, as soon as the next page is on screen, the wait that instrumentation-client.ts started. */
export default function PageChange() {
  const pathname = usePathname();
  useLayoutEffect(() => endPageChange(pathname), [pathname]);
  return null;
}
