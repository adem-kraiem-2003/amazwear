import MobileHeader from "@/components/layout/MobileHeader";
import DesktopHeader from "@/components/layout/DesktopHeader";
import DesktopFooter from "@/components/layout/DesktopFooter";
import MobileCheckout from "@/components/checkout/MobileCheckout";
import DesktopCheckout from "@/components/checkout/DesktopCheckout";

export default function CheckoutPage() {
  return (
    <>
      <div className="block lg:hidden">
        <MobileHeader />
        <div className="pt-16 pb-24">
          <MobileCheckout />
        </div>
      </div>
      <div className="hidden lg:block">
        <DesktopHeader />
        <DesktopCheckout />
        <DesktopFooter />
      </div>
    </>
  );
}
