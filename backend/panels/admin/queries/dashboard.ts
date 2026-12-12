import { prisma } from "../../../db";

export async function getDashboardStats() {
  const [totalProducts, totalOrders, customers, pendingOrders, lowStock, orderValue, recentOrders] = await Promise.all([
    prisma.products.count(),

    prisma.orders.count(),

    prisma.users.count({
      where: { role: "user" },
    }),

    prisma.orders.count({
      where: { status: "pending" },
    }),

    prisma.product_variants.count({
      where: {
        stock: {
          gt: 0,
          lte: 5,
        },
      },
    }),

    prisma.orders.aggregate({
      _sum: { total: true },
    }),

    prisma.orders.findMany({
      take: 5,
      orderBy: { id: "desc" },
      select: {
        id: true,
        customer_name: true,
        customer_email: true,
        status: true,
        total: true,
        created_at: true,
      },
    }),
  ]);

  return {
    totalProducts,
    totalOrders,
    customers,
    pendingOrders,
    lowStock,
    totalOrderValue: Number(orderValue._sum.total ?? 0),

    recentOrders: recentOrders.map((order) => ({
      id: order.id,
      customerName: order.customer_name,
      customerEmail: order.customer_email,
      status: order.status,
      total: Number(order.total),
      createdAt: order.created_at,
    })),
  };
}
