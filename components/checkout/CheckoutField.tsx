import { useState, type ReactNode } from "react";
import Fold from "@/components/shared/Fold";

type Props = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export default function CheckoutField({ id, label, error, children }: Props) {
  // Kept while its line folds away.
  const [lastError, setLastError] = useState(error);
  if (error && error !== lastError) setLastError(error);

  return (
    <div>
      <label htmlFor={id} className="block font-label-sm text-label-sm text-secondary">
        {label}
      </label>
      {children}
      <Fold open={Boolean(error)}>
        {lastError && (
          <p id={`${id}-error`} className="pt-1 pb-0.5 font-label-sm text-label-sm text-error">
            {lastError}
          </p>
        )}
      </Fold>
    </div>
  );
}
