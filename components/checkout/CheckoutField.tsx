import type { ReactNode } from "react";

type Props = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export default function CheckoutField({ id, label, error, children }: Props) {
  return (
    <div>
      <label htmlFor={id} className="block font-label-sm text-label-sm text-secondary">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 font-label-sm text-label-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
