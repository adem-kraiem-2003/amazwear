"use client";

import ShopNotice from "@/components/shared/ShopNotice";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <ShopNotice
      code="Error"
      title="Something went wrong"
      message="We could not load this page. Please try again in a moment."
      onRetry={retry}
    />
  );
}
