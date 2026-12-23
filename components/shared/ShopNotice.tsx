import Link from "next/link";
import MobileHeader from "@/components/layout/MobileHeader";
import DesktopHeader from "@/components/layout/DesktopHeader";
import DesktopFooter from "@/components/layout/DesktopFooter";
import { COLLECTION_PATH } from "@/lib/routes";
import "@/styles/mobile.css";
import "@/styles/desktop.css";

type Props = {
  code: string;
  title: string;
  message: string;
  onRetry?: () => void;
};

const PRIMARY = "bg-primary text-on-primary font-label-sm text-label-sm uppercase tracking-widest py-4 px-8 rounded-DEFAULT hover:opacity-90 transition-opacity active:scale-[0.98]";
const SECONDARY = "border border-primary text-primary font-label-sm text-label-sm uppercase tracking-widest py-4 px-8 rounded-DEFAULT hover:bg-primary hover:text-on-primary transition-colors active:scale-[0.98]";

function Notice({ code, title, message, onRetry }: Props) {
  return (
    <main className="flex-grow flex flex-col items-center justify-center text-center gap-4 px-margin-mobile py-24">
      <p className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">{code}</p>
      <h1 className="font-headline-md text-headline-md text-primary">{title}</h1>
      <p className="font-body-md text-body-md text-secondary max-w-xs">{message}</p>
      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        {onRetry && (
          <button type="button" onClick={onRetry} className={PRIMARY}>
            Try again
          </button>
        )}
        <Link href={COLLECTION_PATH} className={onRetry ? SECONDARY : PRIMARY}>
          View the collection
        </Link>
      </div>
    </main>
  );
}

export default function ShopNotice(props: Props) {
  return (
    <>
      <div className="flex lg:hidden flex-col min-h-screen pt-16">
        <MobileHeader />
        <Notice {...props} />
      </div>
      <div className="hidden lg:flex flex-col min-h-screen">
        <DesktopHeader />
        <Notice {...props} />
        <DesktopFooter />
      </div>
    </>
  );
}
