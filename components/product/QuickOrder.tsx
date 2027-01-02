import CheckoutForm, { type DirectOrder } from "@/components/checkout/CheckoutForm";
import { blockedLabel } from "@/lib/stock";
import type { Product } from "@/lib/types";

type Props = Pick<DirectOrder, "placeSubmit" | "belowFields"> & {
  onSizeMissing: () => void;
  product: Product;
  color: string;
  size: string;
  image: string;
  soldOut: boolean;
};

export default function QuickOrder({ product, color, size, image, soldOut, onSizeMissing, ...slots }: Props) {
  const line = {
    id: product.id,
    name: product.name,
    price: product.price,
    image,
    color,
    colorHex: product.colors.find((c) => c.name === color)?.hex,
    size,
    quantity: 1,
  };

  // Only a missing size can be mended from the button: sold out and unavailable stay closed.
  const isSizeMissing = !soldOut && Boolean(color) && !size;
  return <CheckoutForm direct={{ line, blockedLabel: blockedLabel(soldOut, color, size), onBlocked: isSizeMissing ? onSizeMissing : undefined, ...slots }} />;
}
