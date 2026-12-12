import { adminRequest } from "./request";
export type Payment = {
  id: number;
  order_id: number;
  method: string;
  status: string;
  transaction_id: string | null;
  orders: { total: string };
};
export type Return = { id: number; order_id: number; reason: string; status: string };
export const getPayments = (page: number) => adminRequest<Payment[]>(`/fulfillment/payments?page=${page}`);
export const getReturns = (page: number) => adminRequest<Return[]>(`/fulfillment/returns?page=${page}`);
export const getReturn = (id: string) => adminRequest<Return>(`/fulfillment/returns/${encodeURIComponent(id)}`);
export const updateReturn = (orderId: number, id: number, data: { status: string }) =>
  adminRequest(`/orders/${orderId}/returns/${id}`, "PATCH", data);
