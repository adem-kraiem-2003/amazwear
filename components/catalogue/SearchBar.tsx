import PhosphorIcon from "@/components/shared/PhosphorIcon";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function SearchBar({ value, onChange }: Props) {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
      }}
      className="w-full bg-surface-container-low rounded-lg h-12 flex items-center px-4 border border-surface-container hover:border-outline-variant focus-within:border-primary transition-colors"
    >
      <PhosphorIcon icon="search" className="text-secondary mr-2" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search collection"
        enterKeyHint="search"
        placeholder="Search collection..."
        className="bg-transparent border-none focus:ring-0 w-full font-body-md text-body-md text-primary placeholder-secondary outline-none"
      />
    </form>
  );
}
