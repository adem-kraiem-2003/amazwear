import type { SizeAdvice } from "@/lib/size-check";

function reason({ basis, size, byHeight, byWeight }: SizeAdvice): string {
  if (basis === "both") return "Your recommended size";
  return `${byHeight} for your height, ${byWeight} for your weight. ${size} gives more room.`;
}

export default function SizeAnswer({ advice }: { advice: SizeAdvice }) {
  return (
    <>
      <span className="block pb-1 font-display-lg text-display-lg">{advice.size}</span>
      <p>{reason(advice)}</p>
    </>
  );
}
