import type { Unit } from "@/lib/size-check";

type Props = { unit: Unit; onChange: (unit: Unit) => void; className?: string };

const UNITS: { id: Unit; name: string }[] = [
  { id: "cm", name: "Centimetres" },
  { id: "in", name: "Inches" },
];

export default function UnitToggle({ unit, onChange, className = "" }: Props) {
  return (
    <div role="group" aria-label="Unit" className={`flex border border-outline-variant bg-surface-container-lowest ${className}`}>
      {UNITS.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          aria-label={name}
          aria-pressed={unit === id}
          onClick={() => onChange(id)}
          className={`size-11 text-sm transition-colors ${unit === id ? "bg-primary text-on-primary" : "text-primary"}`}
        >
          {id}
        </button>
      ))}
    </div>
  );
}
