import MobileHeader from "@/components/layout/MobileHeader";
import DesktopHeader from "@/components/layout/DesktopHeader";
import DesktopFooter from "@/components/layout/DesktopFooter";
import MobileSuccess from "@/components/success/MobileSuccess";
import DesktopSuccess from "@/components/success/DesktopSuccess";

export default function OrderConfirmedPage() {
  return (
    <>
      <div className="block lg:hidden">
        <MobileHeader />
        <MobileSuccess />
      </div>
      <div className="hidden lg:block">
        <DesktopHeader />
        <DesktopSuccess />
        <DesktopFooter />
      </div>
    </>
  );
}
