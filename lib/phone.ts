// Kept in step with django_ecomerce/api/phone.py: both accept and refuse the same numbers.
const SEPARATORS = /[\s.\-()/\u2010-\u2015\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const TUNISIAN_NUMBER = /^(?:\+216|00216|216(?=\d{8}$))?([2-9]\d{7})$/;

export function normalizeTunisianPhone(input: string): string | null {
  const match = TUNISIAN_NUMBER.exec(input.replace(SEPARATORS, ""));
  return match ? `+216${match[1]}` : null;
}

export function formatPhone(phone: string): string {
  return phone.replace(/^\+216(\d{2})(\d{3})(\d{3})$/, "+216 $1 $2 $3");
}
