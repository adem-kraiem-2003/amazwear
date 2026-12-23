import ProductImage from "@/components/shared/ProductImage";
import { formatPrice } from "@/lib/price";
import type { CartItem } from "@/stores/cart-store";

function variantLabel({ color, size, quantity }: CartItem) {
  return [color, size && `Size: ${size}`, `Qty: ${quantity}`].filter(Boolean).join(" / ");
}

export default function OrderLines({ items }: { items: CartItem[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={`${item.id}-${item.color}-${item.size}`} className="flex gap-4 items-start">
          <div className="w-20 h-24 shrink-0 bg-surface-container rounded overflow-hidden">
            <ProductImage alt={item.name} className="w-full h-full object-cover" src={item.image} size="thumbnail" />
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="font-body-md text-body-md text-primary font-medium">{item.name}</p>
            <p className="font-body-md text-body-md text-secondary mt-1">{variantLabel(item)}</p>
            <p className="font-body-md text-body-md text-primary mt-2">{formatPrice(item.price * item.quantity)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
