import CheckoutForm from "./CheckoutForm";
import CheckoutGate from "./CheckoutGate";
import OrderSummary from "./OrderSummary";

export default function MobileCheckout() {
  return (
    <main className="flex-grow pt-8 px-margin-mobile pb-12 overflow-y-auto">
      <CheckoutGate>
        <h1 className="mb-8 font-headline-md text-headline-md text-primary">Checkout</h1>
        <CheckoutForm />
        <div className="w-full h-px bg-surface-container my-8" />
        <OrderSummary compact />
      </CheckoutGate>
    </main>
  );
}
