// Kept in step with django_ecomerce/api/phone.py: both accept and refuse the same numbers.
const SEPARATORS = /[\s.\-()/\u2010-\u2015\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const TUNISIAN_NUMBER = /^(?:\+216|00216|216(?=\d{8}$))?([2-9]\d{7})$/;

export function normalizeTunisianPhone(input: string): string | null {
  const match = TUNISIAN_NUMBER.exec(input.replace(SEPARATORS, ""));
  return match ? `+216${match[1]}` : null;
}

// The field holds the local digits only, so a pasted "+216 98 123 456" loses its country code first.
// Anything still longer is refused: cut short, it could pass as somebody else's number.
export function typedPhone(input: string, previous: string): string {
  const digits = input.replace(/\D/g, "").replace(/^(?:00)?216(?=\d{8}$)/, "");
  return digits.length > 8 ? previous : digits;
}

/** With non-breaking spaces: a number is never cut at the end of a line. */
export function formatPhone(phone: string): string {
  return phone.replace(/^\+216(\d{2})(\d{3})(\d{3})$/, "+216\u00a0$1\u00a0$2\u00a0$3");
}
