import Link from "next/link";
import MenuButton from "./MenuButton";
import CartButton from "./CartButton";
import { COLLECTION_PATH } from "@/lib/routes";
import RyvoLogo from "@/components/shared/RyvoLogo";

export default function MobileHeader() {
  return (
    <header className="bg-background/80 backdrop-blur-md fixed top-0 w-full z-50 flex justify-between items-center px-margin-mobile h-16 max-w-7xl mx-auto">
      <MenuButton className="text-secondary hover:opacity-70 transition-opacity scale-98 active:scale-95 duration-200" />
      <Link href={COLLECTION_PATH} className="flex items-center text-primary">
        <RyvoLogo className="h-12 w-auto" title="RYVO" />
      </Link>
      <div className="flex items-center gap-4">
        <CartButton className="text-secondary hover:opacity-70 transition-opacity scale-98 active:scale-95 duration-200" />
      </div>
    </header>
  );
}
