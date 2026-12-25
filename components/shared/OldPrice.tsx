import { oldPriceLabel } from "@/lib/price";

type Props = {
  price: number;
  originalPrice: number | null;
  currency: string;
};

export default function OldPrice({ price, originalPrice, currency }: Props) {
  const label = oldPriceLabel(price, originalPrice, currency);
  if (!label) return null;

  return (
    <s className="text-secondary text-sm line-through">
      <span className="sr-only">Previous price: </span>
      {label}
    </s>
  );
}
