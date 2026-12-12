import { prisma as db } from "../../../db";
import type { DiscountInput } from "../types/discount";

export class DiscountNotFoundError extends Error {
  constructor() {
    super("Discount not found");
  }
}

export class DiscountProductsError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export async function getDiscounts() {
  const discounts = await db.discounts.findMany({
    orderBy: { id: "desc" },
    include: { products: { select: { id: true, name: true, price: true } } },
  });

  return discounts.map(({ products, ...discount }) => ({
    ...discount,
    percentage: Number(discount.percentage),
    products: products.map((product) => ({ ...product, price: Number(product.price) })),
    product_count: products.length,
    product_ids: products.map((product) => product.id),
  }));
}

export async function getDiscountProducts() {
  const products = await db.products.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, price: true, discount_id: true },
  });
  return products.map((product) => ({ ...product, price: Number(product.price) }));
}

export async function createDiscount(input: DiscountInput) {
  return db.$transaction(async (tx) => {
    if (input.product_ids.length) {
      const count = await tx.products.count({ where: { id: { in: input.product_ids } } });
      if (count !== input.product_ids.length) throw new DiscountProductsError("Some products were not found");

      const alreadyDiscounted = await tx.products.count({
        where: { id: { in: input.product_ids }, discount_id: { not: null } },
      });
      if (alreadyDiscounted) throw new DiscountProductsError("Some products already have a discount");
    }

    const discount = await tx.discounts.create({
      data: {
        name: input.name,
        percentage: input.percentage,
        start_date: input.start_date,
        end_date: input.end_date,
      },
    });

    if (input.product_ids.length) {
      await tx.products.updateMany({
        where: { id: { in: input.product_ids } },
        data: { discount_id: discount.id },
      });
    }
    return { id: discount.id };
  });
}

export async function updateDiscount(id: number, input: DiscountInput) {
  return db.$transaction(async (tx) => {
    const exists = await tx.discounts.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new DiscountNotFoundError();

    if (input.product_ids.length) {
      const count = await tx.products.count({ where: { id: { in: input.product_ids } } });
      if (count !== input.product_ids.length) throw new DiscountProductsError("Some products were not found");

      const alreadyDiscounted = await tx.products.count({
        where: {
          id: { in: input.product_ids },
          discount_id: { not: null },
          NOT: { discount_id: id },
        },
      });
      if (alreadyDiscounted) throw new DiscountProductsError("Some products already have another discount");
    }

    await tx.discounts.update({
      where: { id },
      data: {
        name: input.name,
        percentage: input.percentage,
        start_date: input.start_date,
        end_date: input.end_date,
      },
    });

    await tx.products.updateMany({ where: { discount_id: id }, data: { discount_id: null } });

    if (input.product_ids.length) {
      await tx.products.updateMany({
        where: { id: { in: input.product_ids } },
        data: { discount_id: id },
      });
    }
    return { success: true };
  });
}

export async function deleteDiscount(id: number) {
  return db.$transaction(async (tx) => {
    const exists = await tx.discounts.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new DiscountNotFoundError();

    await tx.products.updateMany({ where: { discount_id: id }, data: { discount_id: null } });
    await tx.discounts.delete({ where: { id } });
    return { success: true };
  });
}
