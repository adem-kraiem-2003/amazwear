import Link from "next/link";
import MenuButton from "./MenuButton";
import CartButton from "./CartButton";
import { COLLECTION_PATH } from "@/lib/routes";
import RyvoLogo from "@/components/shared/RyvoLogo";
import "./header.css";

export default function MobileHeader() {
  return (
    <header className="[view-transition-name:site-header] header-line bg-background fixed top-0 w-full z-50 flex justify-between items-center px-margin-mobile h-16 max-w-7xl mx-auto">
      <MenuButton className="-ml-2.5 flex size-11 items-center justify-center text-primary transition-transform active:scale-90" />
      <Link href={COLLECTION_PATH} className="flex items-center text-primary">
        <span data-header-logo className="[view-transition-name:ryvo-logo]">
          <RyvoLogo className="h-12 w-auto" title="RYVO" />
        </span>
      </Link>
      <CartButton className="-mr-2.5 flex size-11 items-center justify-center text-primary transition-transform active:scale-90" />
    </header>
  );
}
