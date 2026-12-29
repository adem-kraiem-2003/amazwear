import type { SizeAdvice } from "@/lib/size-check";

function reason({ basis, size, byHeight, byWeight }: SizeAdvice): string {
  if (basis === "both") return "Your recommended size";
  return `${byHeight} for your height, ${byWeight} for your weight. ${size} gives more room.`;
}

export default function SizeAnswer({ advice }: { advice: SizeAdvice }) {
  return (
    <>
      {/* A new size is uncovered anew. The padding leaves the slab room to cover the whole letter at the start. */}
      <span
        key={advice.size}
        className="cut-reveal -mx-3 mb-1 block w-fit overflow-hidden px-3 font-display-lg text-display-lg [--slab-color:var(--color-background)] [--slab-wait:0ms]"
      >
        {advice.size}
      </span>
      <p>{reason(advice)}</p>
    </>
  );
}
