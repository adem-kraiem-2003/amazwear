type KeyStore = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const NAME = "ryvo-order-key";
// Stands in when the browser blocks storage: the key then lasts until the page is reloaded.
let remembered: string | null = null;

// randomUUID and crypto.subtle only exist over HTTPS, getRandomValues works everywhere.
function newKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// FNV-1a: enough to tell whether the order changed, without keeping the shopper's details.
function fingerprint(order: unknown): string {
  let hash = 0x811c9dc5;
  for (const char of JSON.stringify(order)) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  return (hash >>> 0).toString(16);
}

function saved(store?: KeyStore): string | null {
  try {
    return (store ?? sessionStorage).getItem(NAME) ?? remembered;
  } catch {
    return remembered;
  }
}

// The same order gets the same key until it is confirmed, so a retry is not recorded twice.
export function orderKeyFor(order: unknown, store?: KeyStore): string {
  const mark = fingerprint(order);
  const [savedMark, savedKey] = (saved(store) ?? "").split(":");
  if (savedMark === mark && savedKey) return savedKey;

  const key = newKey();
  remembered = `${mark}:${key}`;
  try {
    (store ?? sessionStorage).setItem(NAME, remembered);
  } catch {
    return key;
  }
  return key;
}

export function forgetOrderKey(store?: KeyStore): void {
  remembered = null;
  try {
    (store ?? sessionStorage).removeItem(NAME);
  } catch {
    return;
  }
}
