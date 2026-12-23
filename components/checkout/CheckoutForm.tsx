"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import { useCartStore, type CartItem } from "@/stores/cart-store";
import { ApiError, createOrder } from "@/lib/api";
import { buildOrderPayload, cartTotal, missingVariantItems, orderFailureMessage } from "@/lib/order";
import { forgetOrderKey, orderKeyFor } from "@/lib/order-key";
import { useOrderStore } from "@/stores/order-store";
import { GOVERNORATES } from "@/lib/governorates";
import { normalizeTunisianPhone } from "@/lib/phone";
import { SHIPPING_FIELDS, validateShipping, type ShippingErrors, type ShippingField } from "@/lib/shipping";
import CheckoutField from "./CheckoutField";

const EASE = [0.16, 1, 0.3, 1] as [number, number, number, number];

export default function CheckoutForm() {
  const router = useRouter();
  const cartItems = useCartStore((s) => s.cartItems);
  const removeItem = useCartStore((s) => s.removeItem);
  const setLastOrder = useOrderStore((s) => s.setLastOrder);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    governorate: "",
    city: "",
    address: "",
    note: "",
  });
  const [errors, setErrors] = useState<ShippingErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [placedItems, setPlacedItems] = useState<CartItem[]>([]);
  // The mobile and desktop trees each render this form, so field ids must differ between them.
  const formId = useId();

  // Emptying the bag while this page is still shown would flash its empty state, so ordered lines go when it is left,
  // including by closing or reloading the tab, which would otherwise keep them in the saved bag.
  useEffect(() => {
    const dropOrdered = () => placedItems.forEach((item) => removeItem(item.id, item.color, item.size));
    window.addEventListener("pagehide", dropOrdered);
    return () => {
      window.removeEventListener("pagehide", dropOrdered);
      dropOrdered();
    };
  }, [placedItems, removeItem]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field in errors) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (apiError) setApiError(null);
  };

  const focusField = (form: EventTarget, field: ShippingField) => {
    const control = (form as HTMLFormElement).elements.namedItem(field) as HTMLElement | null;
    control?.focus({ preventScroll: true });
    control?.scrollIntoView({ block: "center" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (processing) return;

    const found = validateShipping(formData);
    setErrors(found);
    const firstInvalid = SHIPPING_FIELDS.find((field) => found[field]);
    const phone = normalizeTunisianPhone(formData.phone);
    if (firstInvalid || !phone) {
      focusField(e.currentTarget, firstInvalid ?? "phone");
      return;
    }
    if (cartItems.length === 0) {
      setApiError("Your cart is empty.");
      return;
    }

    const unorderable = missingVariantItems(cartItems);
    if (unorderable.length > 0) {
      const names = unorderable.map((item) => item.name).join(", ");
      setApiError(`Some items can't be ordered because no colour or size is set: ${names}. Remove them from your bag to continue.`);
      return;
    }

    setProcessing(true);
    setApiError(null);

    const order = buildOrderPayload({ ...formData, phone }, cartItems);
    const result = await createOrder({ ...order, orderKey: orderKeyFor(order) });

    if (result.success && result.orderId !== undefined) {
      forgetOrderKey();
      setLastOrder({ orderId: result.orderId, items: cartItems, total: result.total ?? cartTotal(cartItems), phone });
      setPlacedItems(cartItems);
      router.push("/order-confirmed");
      return;
    }

    setProcessing(false);
    setApiError(orderFailureMessage(result.error instanceof ApiError ? result.error.details : []));
  };

  // styled-jsx only scopes a className written on the element, not one that arrives through a spread.
  const inputClass = (field: ShippingField | "note") =>
    `input-underline w-full font-body-md text-body-md text-primary placeholder-outline ${
      field !== "note" && errors[field] ? "error" : ""
    }`;

  const controlProps = (field: ShippingField | "note") => {
    const invalid = field !== "note" && Boolean(errors[field]);
    return {
      id: `${formId}-${field}`,
      name: field,
      value: formData[field],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => handleChange(field, e.target.value),
      disabled: processing,
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? `${formId}-${field}-error` : undefined,
    };
  };

  const fieldProps = (field: ShippingField | "note", label: string) => ({
    id: `${formId}-${field}`,
    label,
    error: field === "note" ? undefined : errors[field],
  });

  return (
    <form className="space-y-8" onSubmit={handleSubmit} noValidate>
      <section className="space-y-6">
        <h2 className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4">Shipping Details</h2>
        <CheckoutField {...fieldProps("fullName", "Full name")}>
          <input {...controlProps("fullName")} className={inputClass("fullName")} autoComplete="name" maxLength={100} aria-required />
        </CheckoutField>
        <CheckoutField {...fieldProps("phone", "Phone number")}>
          <input
            {...controlProps("phone")} className={inputClass("phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98 123 456"
            maxLength={30}
            aria-required
          />
        </CheckoutField>
        <div className="grid grid-cols-2 gap-4 items-start">
          <CheckoutField {...fieldProps("governorate", "Governorate")}>
            <select {...controlProps("governorate")} className={inputClass("governorate")} autoComplete="address-level1" aria-required>
              <option value="">Choose</option>
              {GOVERNORATES.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </CheckoutField>
          <CheckoutField {...fieldProps("city", "City")}>
            <input {...controlProps("city")} className={inputClass("city")} autoComplete="address-level2" maxLength={60} aria-required />
          </CheckoutField>
        </div>
        <CheckoutField {...fieldProps("address", "Street address")}>
          <input {...controlProps("address")} className={inputClass("address")} autoComplete="street-address" maxLength={255} aria-required />
        </CheckoutField>
        <CheckoutField {...fieldProps("note", "Delivery note (optional)")}>
          <input {...controlProps("note")} className={inputClass("note")} />
        </CheckoutField>
      </section>
      {apiError && (
        <p role="alert" className="text-error font-body-md text-body-md text-sm">{apiError}</p>
      )}
      <p className="font-label-sm text-label-sm text-secondary text-center">
        We&apos;ll call you to confirm your order. You pay on delivery.
      </p>
      <button
        type="submit"
        disabled={processing}
        className={`w-full h-12 rounded font-body-md text-body-md font-medium flex items-center justify-center overflow-hidden transition-[background-color,transform] duration-200 active:scale-[0.98] ${
          processing ? "processing-bg text-on-primary" : "bg-primary text-on-primary"
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {processing ? (
            <motion.span
              key="processing"
              className="flex items-center gap-2"
              initial={{ opacity: 0, filter: "blur(4px)", y: 6 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, filter: "blur(4px)", y: -6 }}
              transition={{ duration: 0.2, ease: EASE }}
            >
              Processing
              <PhosphorIcon icon="progress_activity" className="animate-spin" size={16} />
            </motion.span>
          ) : (
            <motion.span
              key="submit"
              initial={{ opacity: 0, filter: "blur(4px)", y: 6 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, filter: "blur(4px)", y: -6 }}
              transition={{ duration: 0.2, ease: EASE }}
            >
              Complete Order
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <style jsx>{`
        .input-underline {
          border: none;
          border-bottom: 1px solid #cfc4c5;
          background-color: transparent;
          padding: 12px 0;
          transition: border-color 0.2s ease;
        }
        .input-underline:focus {
          outline: none;
          border-bottom: 1px solid #000000;
          box-shadow: none;
        }
        .input-underline.error {
          border-bottom: 1px solid #ba1a1a;
        }
        select.input-underline {
          appearance: none;
          padding-right: 24px;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23000000'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right center;
          background-size: 16px;
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        .processing-bg {
          animation: shimmer 2s infinite linear;
          background: linear-gradient(to right, #000 4%, #333 25%, #000 36%);
          background-size: 1000px 100%;
        }
      `}</style>
    </form>
  );
}
