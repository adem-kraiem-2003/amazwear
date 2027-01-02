import { normalizeTunisianPhone } from "./phone";

export const SHIPPING_FIELDS = ["fullName", "phone", "governorate", "city", "address"] as const;

export type ShippingField = (typeof SHIPPING_FIELDS)[number];
export type ShippingErrors = Partial<Record<ShippingField, string>>;

const MISSING: Record<ShippingField, string> = {
  fullName: "Enter your full name.",
  phone: "Enter your phone number so we can call you.",
  governorate: "Choose your governorate.",
  city: "Choose your city.",
  address: "Enter your street address.",
};

export function validateShipping(form: Readonly<Record<ShippingField, string>>): ShippingErrors {
  const errors: ShippingErrors = {};
  for (const field of SHIPPING_FIELDS) {
    if (!form[field].trim()) errors[field] = MISSING[field];
  }
  if (!errors.phone && !normalizeTunisianPhone(form.phone)) {
    errors.phone = "Enter a Tunisian number, for example 98 123 456.";
  }
  return errors;
}
