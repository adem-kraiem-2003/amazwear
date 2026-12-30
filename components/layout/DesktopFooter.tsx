import RyvoLogo from "@/components/shared/RyvoLogo";

export default function DesktopFooter() {
  return (
    <footer className="w-full bg-surface border-t border-outline-variant mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center w-full px-margin-desktop py-12 max-w-[1440px] mx-auto gap-8 md:gap-0">
        <div className="flex-1">
          <RyvoLogo className="h-16 w-auto text-primary" title="RYVO" />
        </div>
        <div className="flex-1 flex justify-center">
          <span className="font-label-sm text-label-sm text-secondary">&copy; {new Date().getFullYear()} RYVO. All rights reserved.</span>
        </div>
        <div className="flex-1" />
      </div>
    </footer>
  );
}
