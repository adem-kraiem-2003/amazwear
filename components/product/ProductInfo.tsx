import OldPrice from "@/components/shared/OldPrice";
import ProductBadge from "@/components/shared/ProductBadge";
import { priceLabel } from "@/lib/price";
import Accordion from "./Accordion";
import ShareButton from "./ShareButton";

const SECTION = "border-b border-surface-container px-margin-mobile";

type Props = {
  name: string;
  price: number;
  originalPrice: number | null;
  currency: string;
  description?: string;
  details?: string[];
  soldOut?: boolean;
  isNew?: boolean;
};

export default function ProductInfo({ name, price, originalPrice, currency, description, details = [], soldOut, isNew }: Props) {
  return (
    <>
      <div className="px-margin-mobile py-6 flex flex-col gap-unit">
        <div className="flex justify-between items-start gap-4">
          <h1 className="font-headline-md text-headline-md text-primary">{name}</h1>
          <ShareButton name={name} />
        </div>
        <p className="flex items-baseline gap-2 font-body-lg text-body-lg text-secondary">
          {priceLabel(price, currency)}
          <OldPrice price={price} originalPrice={originalPrice} currency={currency} />
        </p>
        <ProductBadge soldOut={soldOut} isNew={isNew} />
      </div>

      <div className="w-full h-px bg-surface-container" />

      {(description || details.length > 0) && (
        <Accordion title="Details" isOpenAtFirst className={SECTION}>
          <div className="pb-6 flex flex-col gap-3 font-body-md text-body-md text-on-surface-variant">
            {description && <p>{description}</p>}
            {details.length > 0 && (
              <ul className="list-disc pl-4 space-y-1 text-secondary">
                {details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        </Accordion>
      )}

      <Accordion title="Shipping &amp; Returns" className={SECTION}>
        <p className="pb-6 font-body-md text-body-md text-secondary">
          Payment on delivery. Returns accepted within 30 days — items must be unworn and in original packaging.
        </p>
      </Accordion>
    </>
  );
}
