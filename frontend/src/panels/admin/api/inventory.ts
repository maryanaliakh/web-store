import { adminRequest } from "./request";
export type Variant = { id: number; size: string; color: string; stock: number; products: { name: string } };
export type Movement = {
  id: number;
  product_name?: string | null;
  variant_id?: number;
  size?: string;
  color?: string;
  before_stock: number;
  after_stock: number;
  reason: string;
  admin_id: number | null;
  created_at: string;
};

export type InventoryFilters = { q: string; threshold: number; low: boolean; page: number };
export const inventoryQuery = ({ q, threshold, low, page }: InventoryFilters) =>
  new URLSearchParams({ q, threshold: String(threshold), low: String(low), page: String(page) }).toString();
export type InventoryResult = { rows: Variant[]; total: number; page: number };
export const getInventory = (filters: InventoryFilters) =>
  adminRequest<InventoryResult>(`/inventory?${inventoryQuery(filters)}`);
export const getVariant = (id: string) => adminRequest<Variant>(`/inventory/${encodeURIComponent(id)}`);
export type StockHistoryQuery = { id?: string; page: number };
export const stockHistoryKey = ({ id, page }: StockHistoryQuery) => (id ? `variant:${id}` : `page:${page}`);
export const getStockHistory = ({ id, page }: StockHistoryQuery) =>
  adminRequest<Movement[]>(id ? `/inventory/${encodeURIComponent(id)}/history` : `/inventory/history?page=${page}`);
export const updateStock = (id: number, data: { stock: number; expected: number; reason: string }) =>
  adminRequest(`/inventory/${id}`, "PATCH", data);
