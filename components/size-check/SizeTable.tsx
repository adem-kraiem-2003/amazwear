import { MEASURES } from "@/lib/size-check";
import type { SizeGuide } from "@/lib/types";

type Props = { guide: SizeGuide; highlighted: string };

export default function SizeTable({ guide, highlighted }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-center tabular-nums text-primary">
        <caption className="pb-2 text-left text-sm text-secondary">Garment laid flat, in cm</caption>
        <thead>
          <tr className="border-b border-primary text-sm">
            <th scope="col" className="py-2 pl-3 text-left font-medium">Size</th>
            {guide.measures.map((key) => <th key={key} scope="col" className="px-1 py-2 font-medium">{MEASURES[key]}</th>)}
          </tr>
        </thead>
        <tbody>
          {guide.sizes.map(({ size, values }) => {
            const isMine = size === highlighted;
            return (
              <tr
                key={size}
                aria-current={isMine || undefined}
                className={`h-11 border-b border-outline-variant transition-colors duration-move ${isMine ? "bg-surface-container font-semibold" : ""}`}
              >
                <th scope="row" className="pl-3 text-left font-semibold">{size}</th>
                {guide.measures.map((key) => <td key={key} className="px-1">{values[key] ?? "–"}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
