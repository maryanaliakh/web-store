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

export async function getUserAddresses(userId: number) {
  return prisma.addresses.findMany({
    where: {
      user_id: userId,
    },
    orderBy: [{ is_default: "desc" }, { created_at: "desc" }],
  });
}

export async function createAddress(
  userId: number,
  data: {
    name: string;
    phone: string;
    country: string;
    city: string;
    postal_code: string;
    street: string;
    building: string;
    apartment?: string | null;
    is_default?: boolean;
  }
) {
  return prisma.$transaction(async (tx) => {
    if (data.is_default === true) {
      await tx.addresses.updateMany({
        where: {
          user_id: userId,
          is_default: true,
        },
        data: {
          is_default: false,
        },
      });
    }

    return tx.addresses.create({
      data: {
        user_id: userId,
        name: data.name,
        phone: data.phone,
        country: data.country,
        city: data.city,
        postal_code: data.postal_code,
        street: data.street,
        building: data.building,
        apartment: data.apartment ?? null,
        is_default: data.is_default ?? false,
      },
    });
  });
}

export async function deleteAddress(userId: number, addressId: number) {
  return prisma.addresses.deleteMany({
    where: {
      id: addressId,
      user_id: userId,
    },
  });
}
