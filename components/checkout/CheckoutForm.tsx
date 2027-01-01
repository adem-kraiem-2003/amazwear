"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { coverPageFrom, prepareOrderMoment } from "@/components/order-moment/order-moment";
import { useHydrated } from "@/components/shared/use-hydrated";
import { useCartStore, type CartItem } from "@/stores/cart-store";
import { ApiError, createOrder } from "@/lib/api";
import { buildOrderPayload, cartTotal, deliveryOf, missingVariantItems, orderFailureMessage, tooManyItemsMessage } from "@/lib/order";
import { forgetOrderKey, orderKeyFor } from "@/lib/order-key";
import { formatPrice } from "@/lib/price";
import { ORDER_CONFIRMED_PATH } from "@/lib/routes";
import { useOrderStore } from "@/stores/order-store";
import { GOVERNORATES } from "@/lib/governorates";
import { normalizeTunisianPhone, typedPhone } from "@/lib/phone";
import { glideTo } from "@/lib/scroll";
import { SHIPPING_FIELDS, validateShipping, type ShippingErrors, type ShippingField } from "@/lib/shipping";
import CheckoutField from "./CheckoutField";
import CityField from "./CityField";
import OrderButton from "./OrderButton";
import "./checkout-form.css";

const INPUT_CLASS = "input-underline w-full font-body-md text-body-md text-primary placeholder-outline";

export type DirectOrder = {
  line: CartItem;
  blockedLabel?: string;
  /** What the button does instead of ordering, when what blocks it can be fixed on the page. */
  onBlocked?: () => void;
  // The page puts the order button where its main action sits, away from the fields.
  placeSubmit: (submit: ReactNode) => ReactNode;
  belowFields?: (submit: ReactNode) => ReactNode;
};

type Props = {
  // Set on a product page: this line is ordered on its own and the bag is left as it is.
  direct?: DirectOrder;
};

// On a product page the order button is there twice, and Enter in a field submits with the first one, seen or not.
const buttonOnScreen = (form: HTMLFormElement, pressed: HTMLElement | null) =>
  [pressed, ...form.querySelectorAll<HTMLElement>('button[type="submit"]')].find((button) => button?.getClientRects().length) ?? null;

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
  const [sendFailed, setSendFailed] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [placedItems, setPlacedItems] = useState<CartItem[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const pressedButton = useRef<HTMLElement>(null);
  // Changes at once, where `processing` waits for the next render: two presses in a row send one order.
  const isSending = useRef(false);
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

  // The whole form is disabled while it is sent, which takes the keyboard away from it.
  useEffect(() => {
    if (sendFailed) pressedButton.current?.focus({ preventScroll: true });
  }, [sendFailed]);

  // Both are there before the order is confirmed, even on a slow connection.
  const prepareConfirmation = () => {
    prepareOrderMoment();
    router.prefetch(ORDER_CONFIRMED_PATH);
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: field === "phone" ? typedPhone(value, prev.phone) : value };
      // A city belongs to its governorate.
      return field === "governorate" && value !== prev.governorate ? { ...next, city: "" } : next;
    });
    if (field in errors) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (apiError) setApiError(null);
    if (sendFailed) setSendFailed(false);
  };

  const focusField = (form: EventTarget, field: ShippingField) => {
    const control = (form as HTMLFormElement).elements.namedItem(field) as HTMLElement | null;
    control?.focus({ preventScroll: true });
    glideTo(control, "center");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSending.current) return;
    if (direct?.blockedLabel) {
      direct.onBlocked?.();
      return;
    }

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

    isSending.current = true;
    pressedButton.current = buttonOnScreen(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    setProcessing(true);
    setApiError(null);
    setSendFailed(false);
    prepareConfirmation();

    const order = buildOrderPayload({ ...formData, phone }, lines);
    const result = await createOrder({ ...order, orderKey: orderKeyFor(order) });

    if (result.success && result.orderId !== undefined) {
      forgetOrderKey();
      setLastOrder({
        orderId: result.orderId,
        items: lines,
        total: result.total ?? cartTotal(lines),
        phone,
        shipping: deliveryOf(formData),
      });
      if (!direct) setPlacedItems(lines);
      await coverPageFrom(pressedButton.current);
      router.push(ORDER_CONFIRMED_PATH);
      return;
    }

    isSending.current = false;
    setProcessing(false);
    setSendFailed(true);
    setApiError(orderFailureMessage(result.error instanceof ApiError ? result.error.details : null));
  };

  const inputClass = (field: ShippingField | "note") => `${INPUT_CLASS} ${field !== "note" && errors[field] ? "error" : ""}`;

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
    <OrderButton
      label={direct?.blockedLabel ?? (sendFailed ? "Try again" : direct ? "Order now" : "Complete Order")}
      isReady={isHydrated}
      isBlocked={Boolean(direct?.blockedLabel) && !direct?.onBlocked}
      isSending={processing}
    />
  );

  return (
    <form ref={formRef} onSubmit={handleSubmit} onFocus={prepareConfirmation} noValidate>
      <p role="status" className="sr-only">{processing ? "Sending your order" : ""}</p>
      {direct?.placeSubmit(submit)}
      <div className="space-y-8">
        <section className="@container space-y-6">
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
          {/* Side by side, a city's name is cut off under 448px. */}
          <div className="grid items-start gap-x-4 gap-y-6 @md:grid-cols-2">
            <CheckoutField {...fieldProps("governorate", "Governorate")}>
              <select {...controlProps("governorate")} className={inputClass("governorate")} autoComplete="address-level1" aria-required>
                <option value="">Choose</option>
                {GOVERNORATES.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </CheckoutField>
            <CheckoutField {...fieldProps("city", "City")}>
              <CityField
                key={formData.governorate}
                governorate={formData.governorate}
                control={controlProps("city")}
                onCity={(city) => handleChange("city", city)}
                className={INPUT_CLASS}
              />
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
          <p ref={errorRef} role="alert" className="appear scroll-mt-32 scroll-mb-28 text-error font-body-md text-body-md text-sm">{apiError}</p>
        )}
        {direct && (
          <p className="flex justify-between gap-4 font-body-md text-body-md text-primary">
            <span>{[direct.line.color, direct.line.size && `size ${direct.line.size}`].filter(Boolean).join(", ")}</span>
            <span>{formatPrice(direct.line.price)}</span>
          </p>
        )}
        <p className="font-label-sm text-label-sm leading-normal text-balance text-secondary text-center">
          We&apos;ll call you to confirm your order. You pay on delivery.
        </p>
        {direct ? direct.belowFields?.(submit) : submit}
      </div>
    </form>
  );
}
