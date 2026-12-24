export type Color = {
  name: string;
  hex: string;
};

export type Variant = {
  color: string;
  colorHex: string;
  size: string;
};

export type SizeGuide = {
  garment: string;
  tolerance: number | null;
  chestRoom: { min: number; max: number } | null;
  measures: string[];
  sizes: { size: string; values: Record<string, number> }[];
};

export type Product = {
  id: string;
  name: string;
  price: number;
  originalPrice: number | null;
  currency: string;
  isNew: boolean;
  category: string;
  colors: Color[];
  images: string[];
  onlyVariant?: Variant | null;
  soldOut?: boolean;
  // Detail-only fields
  description?: string;
  details?: string[];
  sizes?: string[];
  availableSizes?: Record<string, string[]>;
  colorImages?: Record<string, string[]>;
  relatedIds?: string[];
  sizeGuide?: SizeGuide | null;
};

export type Category = {
  id: string;
  name: string;
};

export type OrderCartItem = {
  id: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
};

export type OrderPayload = {
  fullName: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  note?: string;
  cartItems: OrderCartItem[];
  orderKey?: string;
};

export type OrderResult = {
  success: boolean;
  orderId?: number;
  total?: number;
  error?: unknown;
};
