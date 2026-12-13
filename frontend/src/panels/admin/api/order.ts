import { API_URL as API_BASE_URL } from "../../../config/api";
const API = `${API_BASE_URL}/api/admin`;
export interface OrderItem {
  id: number;
  product_name: string;
  size: string;
  color: string;
  quantity: number;
  price: string;
}
export interface Payment {
  id: number;
  method: string;
  status: string;
  transaction_id: string | null;
  created_at: string;
}
export interface StatusHistory {
  id: number;
  from_status: string | null;
  to_status: string;
  note: string | null;
  created_at: string;
}
export interface OrderReturn {
  id: number;
  reason: string;
  status: string;
  created_at: string;
}
export interface CustomerMessage {
  id: number;
  subject: string;
  message: string;
  created_at: string;
}
export interface Order {
  id: number;
  status: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_method: string;
  shipping_country: string | null;
  shipping_city: string | null;
  shipping_postal_code: string | null;
  shipping_street: string | null;
  shipping_building: string | null;
  shipping_apartment: string | null;
  shipping_price: string;
  pickup_point_name: string | null;
  store_name: string | null;
  payment_method: string;
  subtotal: string;
  total: string;
  created_at: string | null;
  tracking_number: string | null;
  tracking_carrier: string | null;
  payments: Payment[];
  order_items?: OrderItem[];
  status_history?: StatusHistory[];
  return_requests?: OrderReturn[];
  customer_messages?: CustomerMessage[];
  _count?: { order_items: number };
}
export interface OrderFilters {
  q: string;
  status: string;
  payment: string;
  from: string;
  to: string;
  page: number;
  limit: number;
}
export interface OrderPage {
  data: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(API + path, {
    credentials: "include",
    ...init,
    headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message ?? data.error ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}
export function fetchOrders(filters: OrderFilters) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v !== "" && v !== "all") p.set(k, String(v));
  return request<OrderPage>(`/orders?${p}`);
}
export const fetchOrder = (id: number) => request<Order>(`/orders/${id}`);
export const changeOrderStatus = (id: number, status: string, note = "") =>
  request(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, note }) });
export const updateOrderTracking = (id: number, tracking_number: string, tracking_carrier: string) =>
  request(`/orders/${id}/tracking`, { method: "PATCH", body: JSON.stringify({ tracking_number, tracking_carrier }) });
export const cancelOrder = (id: number, reason: string) =>
  request(`/orders/${id}/cancel`, { method: "POST", body: JSON.stringify({ reason }) });
export const requestOrderReturn = (id: number, reason: string) =>
  request(`/orders/${id}/returns`, { method: "POST", body: JSON.stringify({ reason }) });
export const sendOrderMessage = (id: number, subject: string, message: string) =>
  request(`/orders/${id}/messages`, { method: "POST", body: JSON.stringify({ subject, message }) });

export const updateReturnStatus = (id: number, returnId: number, status: string) =>
  request(`/orders/${id}/returns/${returnId}`, { method: "PATCH", body: JSON.stringify({ status }) });
