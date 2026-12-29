"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { SOLID_BUTTON } from "@/components/shared/button-looks";
import PhosphorIcon from "@/components/shared/PhosphorIcon";
import SwapLabel from "@/components/shared/SwapLabel";
import { useHydrated } from "@/components/shared/use-hydrated";
import { useCartStore, type CartItem } from "@/stores/cart-store";
import { ApiError, createOrder } from "@/lib/api";
import { buildOrderPayload, cartTotal, missingVariantItems, orderFailureMessage, tooManyItemsMessage } from "@/lib/order";
import { forgetOrderKey, orderKeyFor } from "@/lib/order-key";
import { formatPrice } from "@/lib/price";
import { useOrderStore } from "@/stores/order-store";
import { GOVERNORATES } from "@/lib/governorates";
import { normalizeTunisianPhone, typedPhone } from "@/lib/phone";
import { glideTo } from "@/lib/scroll";
import { SHIPPING_FIELDS, validateShipping, type ShippingErrors, type ShippingField } from "@/lib/shipping";
import CheckoutField from "./CheckoutField";

export type DirectOrder = {
  line: CartItem;
  blockedLabel?: string;
  // The page puts the order button where its main action sits, away from the fields.
  placeSubmit: (submit: ReactNode) => ReactNode;
  belowFields?: (submit: ReactNode) => ReactNode;
};

type Props = {
  // Set on a product page: this line is ordered on its own and the bag is left as it is.
  direct?: DirectOrder;
};

export default function CheckoutForm({ direct }: Props) {
  const router = useRouter();
  const cartItems = useCartStore((s) => s.cartItems);
  const removeItem = useCartStore((s) => s.removeItem);
  const lines = direct ? [direct.line] : cartItems;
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
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const isHydrated = useHydrated();
  // The mobile and desktop trees each render this form, so field ids must differ between them.
  const formId = useId();

  // The server sends the form ready to fill: keep what was typed, or put back by the browser, before React took over.
  useLayoutEffect(() => {
    if (!formRef.current) return;
    const held = Object.fromEntries(new FormData(formRef.current)) as Partial<typeof formData>;
    if (!Object.values(held).some(Boolean)) return;
    setFormData((prev) => ({ ...prev, ...held, phone: typedPhone(held.phone ?? "", "") }));
  }, []);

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

  // On a product page the button that failed can be far from this message.
  useEffect(() => {
    if (apiError) glideTo(errorRef.current, "nearest");
  }, [apiError]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: field === "phone" ? typedPhone(value, prev.phone) : value }));
    if (field in errors) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (apiError) setApiError(null);
  };

  const focusField = (form: EventTarget, field: ShippingField) => {
    const control = (form as HTMLFormElement).elements.namedItem(field) as HTMLElement | null;
    control?.focus({ preventScroll: true });
    glideTo(control, "center");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (processing || direct?.blockedLabel) return;

    const found = validateShipping(formData);
    setErrors(found);
    const firstInvalid = SHIPPING_FIELDS.find((field) => found[field]);
    const phone = normalizeTunisianPhone(formData.phone);
    if (firstInvalid || !phone) {
      focusField(e.currentTarget, firstInvalid ?? "phone");
      return;
    }
    if (lines.length === 0) {
      setApiError("Your cart is empty.");
      return;
    }

    const unorderable = missingVariantItems(lines);
    if (unorderable.length > 0) {
      const names = unorderable.map((item) => item.name).join(", ");
      setApiError(`Some items can't be ordered because no colour or size is set: ${names}. Remove them from your bag to continue.`);
      return;
    }

    const tooMany = tooManyItemsMessage(lines);
    if (tooMany) {
      setApiError(tooMany);
      return;
    }

    setProcessing(true);
    setApiError(null);

    const order = buildOrderPayload({ ...formData, phone }, lines);
    const result = await createOrder({ ...order, orderKey: orderKeyFor(order) });

    if (result.success && result.orderId !== undefined) {
      forgetOrderKey();
      setLastOrder({ orderId: result.orderId, items: lines, total: result.total ?? cartTotal(lines), phone });
      if (!direct) setPlacedItems(lines);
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

  const submit = (
    <button
      // Submitted before React took over, the form would reload the page with the shopper's details in its address.
      type={isHydrated ? "submit" : "button"}
      disabled={processing || Boolean(direct?.blockedLabel)}
      className={`w-full ${SOLID_BUTTON} ${processing ? "processing-bg" : ""}`}
    >
      <SwapLabel
        isSwapped={processing}
        next={<>Processing <PhosphorIcon icon="progress_activity" className="animate-spin" size={16} /></>}
      >
        {direct ? direct.blockedLabel ?? "Order now" : "Complete Order"}
      </SwapLabel>
    </button>
  );

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      {direct?.placeSubmit(submit)}
      <div className="space-y-8">
        <section className="space-y-6">
          <h2 className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4">{direct ? "Order directly" : "Shipping Details"}</h2>
          <CheckoutField {...fieldProps("fullName", "Full name")}>
            <input {...controlProps("fullName")} className={inputClass("fullName")} autoComplete="name" maxLength={100} aria-required />
          </CheckoutField>
          <CheckoutField {...fieldProps("phone", "Phone number")}>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pointer-events-none font-body-md text-body-md text-secondary">+216</span>
              <input
                {...controlProps("phone")} className={`${inputClass("phone")} with-prefix`}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98123456"
                aria-required
              />
            </div>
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
          {!direct && (
            <CheckoutField {...fieldProps("note", "Delivery note (optional)")}>
              <input {...controlProps("note")} className={inputClass("note")} maxLength={500} />
            </CheckoutField>
          )}
        </section>
        {apiError && (
          <p ref={errorRef} role="alert" className="scroll-mt-32 scroll-mb-28 text-error font-body-md text-body-md text-sm">{apiError}</p>
        )}
        {direct && (
          <p className="flex justify-between gap-4 font-body-md text-body-md text-primary">
            <span>{[direct.line.color, direct.line.size && `size ${direct.line.size}`].filter(Boolean).join(", ")}</span>
            <span>{formatPrice(direct.line.price)}</span>
          </p>
        )}
        <p className="font-label-sm text-label-sm text-secondary text-center">
          We&apos;ll call you to confirm your order. You pay on delivery.
        </p>
        {direct ? direct.belowFields?.(submit) : submit}
      </div>
      <style jsx>{`
        .input-underline {
          border: none;
          border-bottom: 1px solid #cfc4c5;
          background-color: transparent;
          padding: 12px 0;
          transition: border-color 0.2s ease;
        }
        .input-underline.with-prefix {
          padding-left: 3rem;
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
        /* Global: the button is built outside the tree that styled-jsx scopes. */
        :global(.processing-bg) {
          animation: shimmer 2s infinite linear;
          background: linear-gradient(to right, #000 4%, #333 25%, #000 36%);
          background-size: 1000px 100%;
          color: var(--color-on-primary);
        }
      `}</style>
    </form>
  );
}
