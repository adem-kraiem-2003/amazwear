import Link from "next/link";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { COLLECTION_PATH } from "@/lib/routes";

export default function EmptyBag({ onLeave }: { onLeave: () => void }) {
  return (
    <div className="appear flex-1 flex flex-col items-center justify-center gap-7 px-8 py-16 text-center">
      <div className="relative">
        <div className="w-24 h-24 rounded-full bg-surface-container flex items-center justify-center">
          <PhosphorIcon icon="shopping_bag" size={40} className="text-outline" />
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-surface-container-high flex items-center justify-center">
          <span className="font-label-sm text-[10px] text-secondary font-bold">0</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 max-w-[220px]">
        <h3 className="font-headline-md text-headline-md text-primary">
          Your bag is empty
        </h3>
        <p className="font-body-md text-body-md text-secondary leading-relaxed">
          Discover pieces crafted for those who set the tone.
        </p>
      </div>

      <Link
        href={COLLECTION_PATH}
        onClick={onLeave}
        className="font-label-sm text-label-sm uppercase tracking-widest border border-primary text-primary px-8 py-4 hover:bg-primary hover:text-on-primary transition-[background-color,color,scale] active:scale-[0.97]"
      >
        Explore Collection
      </Link>
    </div>
  );
}
