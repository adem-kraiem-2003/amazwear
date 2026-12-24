import type { Owned, Unit } from "@/lib/size-check";
import { safeLocalStorage } from "@/stores/safe-storage";

// Kept on the customer's own device so the next product answers at once; never sent anywhere.
const KEY = "ryvo-size-check";

export type Remembered = { unit: Unit; owned: Owned; body: number | null };

const NOTHING: Remembered = { unit: "cm", owned: {}, body: null };

function isMeasure(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function recall(): Remembered {
  try {
    const saved = JSON.parse(String(safeLocalStorage.getItem(KEY) ?? "null"));
    if (!saved || typeof saved !== "object") return NOTHING;
    const owned = Object.entries(saved.owned ?? {}).filter((entry): entry is [string, number] => isMeasure(entry[1]));
    return {
      unit: saved.unit === "in" ? "in" : "cm",
      owned: Object.fromEntries(owned),
      body: isMeasure(saved.body) ? saved.body : null,
    };
  } catch {
    return NOTHING;
  }
}

export function remember(values: Remembered): void {
  safeLocalStorage.setItem(KEY, JSON.stringify(values));
}
