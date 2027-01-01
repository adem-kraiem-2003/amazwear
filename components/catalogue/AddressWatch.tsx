"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { announceAddressChange } from "@/lib/use-address-category";

// A category chosen in a menu of this same page changes only the query. Kept apart, so that the page stays static.
export default function AddressWatch() {
  const query = useSearchParams().toString();
  useEffect(() => announceAddressChange(), [query]);
  return null;
}
