export type Discount = {
  id: number;
  name: string;
  percentage: number;
  start_date: string;
  end_date: string;
  product_count: number;
  product_ids: number[];
};

export type DiscountProduct = {
  id: number;
  name: string;
  price: number;
  discount_id: number | null;
};

export type DiscountInput = {
  name: string;
  percentage: number;
  start_date: string;
  end_date: string;
  product_ids: number[];
};

const root = (import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, "");
const API = `${root}/api/admin`;

async function request<T>(path: string, method = "GET", data?: unknown): Promise<T> {
  const response = await fetch(API + path, {
    method,
    credentials: "include",
    headers: data === undefined ? undefined : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.message ?? `Request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

export const getDiscounts = () => request<Discount[]>("/discounts");
export const getDiscountProducts = () => request<DiscountProduct[]>("/discounts/products");
export const createDiscount = (data: DiscountInput) => request<{ id: number }>("/discounts", "POST", data);
export const updateDiscount = (id: number, data: DiscountInput) =>
  request<{ success: boolean }>(`/discounts/${id}`, "PUT", data);
export const deleteDiscount = (id: number) => request<{ success: boolean }>(`/discounts/${id}`, "DELETE");
