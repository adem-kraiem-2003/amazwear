import Link from "next/link";
import CartButton from "./CartButton";
import HeaderSearch from "./HeaderSearch";
import DesktopShopNav from "./DesktopShopNav";
import { HOME_PATH } from "@/lib/routes";
import RyvoLogo from "@/components/shared/RyvoLogo";
import "./header.css";

type Props = {
  search?: {
    value: string;
    onChange: (value: string) => void;
  };
};

export default function DesktopHeader({ search }: Props) {
  return (
    <header
      id="main-header"
      className="[view-transition-name:site-header] desktop-header header-line w-full top-0 bg-surface z-50 sticky"
    >
      <div className="desktop-header-row flex justify-between items-center w-full px-margin-desktop py-6 max-w-[1440px] mx-auto">
        <div className="flex-1 flex items-center">{search && <HeaderSearch {...search} />}</div>
        <div className="flex-1 flex justify-center">
          <Link href={HOME_PATH} className="flex items-center text-primary">
            <span data-header-logo className="[view-transition-name:ryvo-logo] desktop-header-logo">
              <RyvoLogo className="h-16 w-auto" title="RYVO" />
            </span>
          </Link>
        </div>
        <div className="flex-1 flex justify-end items-center gap-8">
          <DesktopShopNav />
          <CartButton className="-mx-2.5 flex size-11 items-center justify-center text-primary transition-[transform,opacity] hover:opacity-70 active:scale-90" />
        </div>
      </div>
    </header>
  );
}
