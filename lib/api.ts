import type { Product, Category, OrderPayload, OrderResult } from "./types";
import { describeErrors } from "./order";

export class ApiError extends Error {
  constructor(readonly details: string[], readonly status: number) {
    super(details.join(" ") || `API error ${status}`);
  }
}

const API_URL =
  typeof window === "undefined"
    ? (process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000")
    : (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000");

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(describeErrors(body?.error), res.status);
  }
  return res.json() as Promise<T>;
}

export async function getProducts(category?: string): Promise<Product[]> {
  const params = new URLSearchParams({ page_size: "200" });
  if (category && category !== "all") params.set("category", category);
  const data = await apiFetch<{ results: Product[] }>(
    `/products/?${params}`,
    { next: { revalidate: 60 } }
  );
  return data.results;
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  if (!slugs.length) return [];
  return apiFetch<Product[]>(
    `/products/by-slugs/?ids=${slugs.map(encodeURIComponent).join(",")}`,
    { next: { revalidate: 60 } }
  );
}

export async function getProduct(slug: string): Promise<Product> {
  return apiFetch<Product>(`/products/${slug}/`, { next: { revalidate: 60 } });
}

export async function getCategories(): Promise<Category[]> {
  return apiFetch<Category[]>("/categories/", { next: { revalidate: 300 } });
}

// A connection that dies without a word would leave the button waiting for minutes. Sending again is safe: see order-key.ts.
const ORDER_TIMEOUT_MS = 30_000;

export async function createOrder(payload: OrderPayload): Promise<OrderResult> {
  try {
    return await apiFetch<OrderResult>("/orders/", {
      method: "POST",
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout?.(ORDER_TIMEOUT_MS),
    });
  } catch (err) {
    return { success: false, error: err };
  }
}
