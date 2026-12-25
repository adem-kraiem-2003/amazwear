import CheckoutForm, { type DirectOrder } from "@/components/checkout/CheckoutForm";
import { blockedLabel } from "@/lib/stock";
import type { Product } from "@/lib/types";

type Props = Pick<DirectOrder, "placeSubmit" | "belowFields"> & {
  product: Product;
  color: string;
  size: string;
  image: string;
  soldOut: boolean;
};

export default function QuickOrder({ product, color, size, image, soldOut, ...slots }: Props) {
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

  return <CheckoutForm direct={{ line, blockedLabel: blockedLabel(soldOut, color, size), ...slots }} />;
}
