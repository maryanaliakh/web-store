import { createReturnRequest, ReturnConflict } from "../../shared/returns";
import { notifyOrder } from "../../shared/notifications";
import * as query from "../queries/order";
import { transporter } from "../../../clients/mailer";

export class OrderValidationError extends Error {}
export class OrderConflictError extends Error {}

function id(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) throw new OrderValidationError("Invalid order ID");
  return parsed;
}
function boundedString(value: unknown, name: string, max: number): string {
  if (typeof value !== "string" || !value.trim() || value.length > max)
    throw new OrderValidationError(`Invalid ${name}`);
  return value.trim();
}
function optionalString(value: unknown, name: string, max: number): string | null {
  if (value === null || value === "") return null;
  return boundedString(value, name, max);
}
function isoDate(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new OrderValidationError("Invalid date format, use YYYY-MM-DD");
  }
  return value;
}
export async function listOrders(raw: Record<string, unknown>) {
  const page = Number(raw.page ?? 1),
    limit = Number(raw.limit ?? 20);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw new OrderValidationError("Invalid pagination");
  }
  const status = String(raw.status ?? "all"),
    payment = String(raw.payment ?? "all");
  if (status !== "all" && !query.ORDER_STATUSES.includes(status as query.OrderStatus)) {
    throw new OrderValidationError("Invalid status");
  }
  if (!["all", "pending", "succeeded", "failed", "refunded", "cancelled"].includes(payment)) {
    throw new OrderValidationError("Invalid payment status");
  }
  const q = String(raw.q ?? "").trim();
  if (q.length > 200) throw new OrderValidationError("Search too long");
  const from = isoDate(raw.from),
    to = isoDate(raw.to);
  if (from && to && from > to) throw new OrderValidationError("Invalid date range");
  return query.listOrders({ q, status, payment, from, to, page, limit });
}
export async function getOrder(rawId: unknown) {
  const order = await query.getOrder(id(rawId));
  if (!order) throw new OrderValidationError("Order not found");
  return order;
}
export async function changeStatus(rawId: unknown, body: any, adminId: number | null) {
  const order = await getOrder(rawId);
  const status = boundedString(body?.status, "status", 30);
  if (!query.ORDER_STATUSES.includes(status as query.OrderStatus)) throw new OrderValidationError("Invalid status");
  if (["cancelled", "delivered"].includes(order.status) && status !== order.status) {
    throw new OrderConflictError("Completed or cancelled order cannot change status");
  }
  if (status === "cancelled" && ["shipped", "delivered"].includes(order.status)) {
    throw new OrderConflictError("Shipped order must follow a return process");
  }
  const result = await query.updateStatus(
    order.id,
    status as query.OrderStatus,
    adminId,
    body?.note ? boundedString(body.note, "note", 1000) : undefined
  );
  if (result.changed) await notifyOrder("status_notification", result.order);
  return result;
}
export async function setTracking(rawId: unknown, body: any) {
  const order = await getOrder(rawId);
  if (order.status === "cancelled") throw new OrderConflictError("Cannot ship a cancelled order");
  return query.updateTracking(
    order.id,
    optionalString(body?.tracking_number, "tracking number", 150),
    optionalString(body?.tracking_carrier, "carrier", 100)
  );
}
export async function cancelOrder(rawId: unknown, body: any, adminId: number | null) {
  return changeStatus(rawId, { status: "cancelled", note: body?.reason || "Cancelled by admin" }, adminId);
}
export async function requestReturn(rawId: unknown, body: any) {
  const order = await getOrder(rawId);
  try {
    return await createReturnRequest(order.id, boundedString(body?.reason, "return reason", 1000));
  } catch (error) {
    if (error instanceof ReturnConflict) throw new OrderConflictError(error.message);
    throw error;
  }
}
export async function sendMessage(rawId: unknown, body: any, adminId: number | null) {
  const order = await getOrder(rawId);
  const subject = boundedString(body?.subject, "subject", 200);
  const message = boundedString(body?.message, "message", 5000);
  // Persist only after the SMTP provider has accepted the message.
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: order.customer_email,
    subject,
    text: message,
  });
  return query.saveMessage(order.id, adminId, subject, message);
}

export async function changeReturnStatus(rawId: unknown, rawReturnId: unknown, body: any) {
  const order = await getOrder(rawId);
  const returnId = id(rawReturnId);
  const ret = order.return_requests.find((r) => r.id === returnId);
  if (!ret) throw new OrderValidationError("Return request not found");
  const status = boundedString(body?.status, "return status", 30);
  const allowed: Record<string, string[]> = {
    requested: ["approved", "rejected"],
    approved: ["received"],
    rejected: [],
    received: [],
  };
  if (!allowed[ret.status]?.includes(status)) throw new OrderConflictError("Invalid return status transition");
  const result = await query.updateReturnStatus(order.id, returnId, status, ret.status);
  if (!result) throw new OrderConflictError("Return status changed. Reload and retry.");
  return result;
}
