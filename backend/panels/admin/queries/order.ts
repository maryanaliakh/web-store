import { prisma as db } from "../../../db";

export const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderFilters {
  q?: string;
  status?: string;
  payment?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export async function listOrders(filters: OrderFilters) {
  const { q, status, payment, from, to } = filters;
  const where: any = {};
  if (q) {
    const id = Number(q.replace(/^#/, ""));
    where.OR = [
      { customer_name: { contains: q, mode: "insensitive" } },
      { customer_email: { contains: q, mode: "insensitive" } },
      ...(Number.isSafeInteger(id) && id > 0 ? [{ id }] : []),
    ];
  }
  if (status && status !== "all") where.status = status;
  if (payment && payment !== "all") where.payments = { some: { status: payment } };
  if (from || to) {
    where.created_at = {};
    if (from) where.created_at.gte = new Date(`${from}T00:00:00.000Z`);
    if (to) where.created_at.lte = new Date(`${to}T23:59:59.999Z`);
  }
  const page = filters.page ?? 1,
    limit = filters.limit ?? 20;
  const [data, total] = await db.$transaction([
    db.orders.findMany({
      where,
      include: { payments: { orderBy: { created_at: "desc" }, take: 1 }, _count: { select: { order_items: true } } },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.orders.count({ where }),
  ]);
  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getOrder(id: number) {
  const order = await db.orders.findUnique({
    where: { id },
    include: {
      order_items: {
        include: {
          product_variants: {
            select: {
              products: {
                select: {
                  product_images: {
                    select: {
                      image_url: true,
                      color: true,
                      sort_order: true,
                    },
                    orderBy: [{ sort_order: "asc" }, { id: "asc" }],
                  },
                },
              },
            },
          },
        },
      },
      payments: {
        orderBy: { created_at: "desc" },
      },
      status_history: {
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
      },
      return_requests: {
        orderBy: { created_at: "desc" },
      },
      customer_messages: {
        orderBy: { created_at: "desc" },
      },
    },
  });

  if (!order) return null;

  return {
    ...order,
    order_items: order.order_items.map((item) => {
      const images = item.product_variants?.products.product_images ?? [];

      const matchingImage = images.find((image) => image.color?.toLowerCase() === item.color.toLowerCase());

      const imageUrl = matchingImage?.image_url ?? images[0]?.image_url ?? null;

      const { product_variants, ...orderItem } = item;

      return {
        ...orderItem,
        image_url: imageUrl,
      };
    }),
  };
}

export async function updateStatus(id: number, status: OrderStatus, adminId: number | null, note?: string) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM orders WHERE id=${id} FOR UPDATE`;
    const current = await tx.orders.findUniqueOrThrow({ where: { id }, select: { status: true } });
    if (current.status === status)
      return { changed: false, order: await tx.orders.findUniqueOrThrow({ where: { id } }) };
    if (["cancelled", "delivered"].includes(current.status)) throw new Error("Order already completed");
    if (status === "cancelled") {
      if (current.status === "shipped") throw new Error("Shipped order must follow a return process");
      await tx.$queryRaw`SELECT set_config('shop.stock_reason','order cancellation',true),set_config('shop.admin_id',${adminId === null ? "" : String(adminId)},true)`;
      const items = await tx.order_items.findMany({ where: { order_id: id } });
      for (const item of items) {
        if (item.variant_id !== null)
          await tx.product_variants.updateMany({
            where: { id: item.variant_id },
            data: { stock: { increment: item.quantity } },
          });
      }
      await tx.payments.updateMany({ where: { order_id: id, status: "pending" }, data: { status: "cancelled" } });
    }
    const result = await tx.orders.update({ where: { id }, data: { status } });
    await tx.order_status_history.create({
      data: { order_id: id, from_status: current.status, to_status: status, admin_id: adminId, note: note || null },
    });
    return { changed: true, order: result };
  });
}

export const updateTracking = (id: number, tracking_number: string | null, tracking_carrier: string | null) =>
  db.orders.update({ where: { id }, data: { tracking_number, tracking_carrier } });

export const saveMessage = (id: number, adminId: number | null, subject: string, message: string) =>
  db.order_customer_messages.create({ data: { order_id: id, admin_id: adminId, subject, message } });

export async function updateReturnStatus(orderId: number, returnId: number, status: string, expected: string) {
  return db.$transaction(async (tx) => {
    const changed = await tx.order_return_requests.updateMany({
      where: { id: returnId, order_id: orderId, status: expected },
      data: { status },
    });
    if (changed.count !== 1) return null;
    return tx.order_return_requests.findUnique({ where: { id: returnId } });
  });
}
