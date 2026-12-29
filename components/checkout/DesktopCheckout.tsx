"use client";

import PhosphorIcon from "@/components/shared/PhosphorIcon";
import CheckoutForm from "./CheckoutForm";
import CheckoutGate from "./CheckoutGate";
import OrderSummary from "./OrderSummary";

export default function DesktopCheckout() {
  return (
    <main className="flex-grow w-full max-w-[1280px] min-h-[calc(100svh-7rem)] mx-auto px-margin-desktop py-12">
      <CheckoutGate>
        <h1 className="mb-8 font-headline-md text-headline-md text-primary">Checkout</h1>
        <div className="flex flex-col md:flex-row gap-16">
          <div className="w-full md:w-[60%]">
            <CheckoutForm />
          </div>
          <div className="w-full md:w-[40%]">
            <div className="sticky top-below-header flex flex-col gap-4">
              <OrderSummary />
              <div className="flex items-center justify-center gap-2 text-secondary font-label-sm text-label-sm">
                <PhosphorIcon icon="lock" size={16} />
                <span>Secure Checkout</span>
              </div>
            </div>
          </div>
        </div>
      </CheckoutGate>
    </main>
  );
}
