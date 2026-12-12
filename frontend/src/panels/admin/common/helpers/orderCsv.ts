import type { Order } from "../../api/order.ts";
export function exportOrdersCsv(items: Order[]): void {
  const fields = ["ID", "Date", "Customer", "Email", "Status", "Payment status", "Payment method", "Total", "Tracking"];
  const quote = (value: unknown) =>
    `"${String(value ?? "")
      .replace(/^([=+@\-\t\r])/, "'$1")
      .replace(/"/g, '""')}"`;
  const lines = [
    fields.map(quote).join(","),
    ...items.map((order) =>
      [
        order.id,
        order.created_at ?? "",
        order.customer_name,
        order.customer_email,
        order.status,
        order.payments[0]?.status ?? "",
        order.payment_method,
        order.total,
        order.tracking_number ?? "",
      ]
        .map(quote)
        .join(",")
    ),
  ];
  const csv = "\uFEFF" + lines.join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "orders-current-page.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
