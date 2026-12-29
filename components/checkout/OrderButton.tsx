import { useEffect, useState } from "react";
import { SOLID_BUTTON } from "@/components/shared/button-looks";
import { RYVO_LONG_RAYS, RYVO_SHORT_RAYS } from "@/components/shared/RyvoLogo";
import RyvoStar from "@/components/shared/RyvoStar";
import SwapLabel from "@/components/shared/SwapLabel";

const SLOW_AFTER_MS = 5000;

type Props = {
  label: string;
  isReady: boolean;
  isBlocked: boolean;
  isSending: boolean;
};

/** While the order is being sent, the star of the logo takes the button and breathes: see checkout-form.css. */
export default function OrderButton({ label, isReady, isBlocked, isSending }: Props) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isSending) return;
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setIsSlow(false);
    };
  }, [isSending]);

  return (
    <button
      // Submitted before React took over, the form would reload the page with the shopper's details in its address.
      type={isReady ? "submit" : "button"}
      disabled={isSending || isBlocked}
      data-sending={isSending || undefined}
      className={`order-button w-full ${SOLID_BUTTON}`}
    >
      <SwapLabel
        isSwapped={isSending}
        next={
          <>
            <span className="order-star">
              <RyvoStar className="order-star-reaches" shapes={RYVO_LONG_RAYS} />
              <RyvoStar shapes={RYVO_SHORT_RAYS} />
            </span>
            {isSlow ? "Still sending" : "Sending"}
          </>
        }
      >
        {label}
      </SwapLabel>
    </button>
  );
}
