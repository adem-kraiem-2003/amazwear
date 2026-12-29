"use client";

import PhosphorIcon from "@/components/shared/PhosphorIcon";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function HeaderSearch({ value, onChange }: Props) {
  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className="w-full max-w-64">
      <label className="flex items-center pb-1 border-b border-transparent focus-within:border-primary transition-colors cursor-text">
        <PhosphorIcon icon="search" className="text-secondary mr-2 flex-shrink-0" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Search collection"
          placeholder="Search"
          className="bg-transparent border-none outline-none text-body-md font-body-md w-full placeholder-secondary focus:ring-0"
        />
      </label>
    </form>
  );
}
