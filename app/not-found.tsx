import type { Metadata } from "next";
import ShopNotice from "@/components/shared/ShopNotice";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return <ShopNotice code="404" title="Page not found" message="This page does not exist or is no longer available." />;
}
