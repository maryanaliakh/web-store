import { prisma as db } from "../../../db";
import type { CreateCategoryInput, UpdateCategoryInput } from "../types/category";

export async function getCategories() {
  return db.categories.findMany({
    orderBy: [{ sort_order: "asc" }, { id: "asc" }],
    include: {
      _count: {
        select: {
          products: true,
          subcategories: true,
        },
      },
    },
  });
}

export async function getCategoryById(id: number) {
  return db.categories.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          products: true,
          subcategories: true,
        },
      },
      subcategories: {
        orderBy: [{ sort_order: "asc" }, { id: "asc" }],
      },
    },
  });
}

export async function createCategory(data: CreateCategoryInput) {
  const lastCategory = await db.categories.aggregate({
    _max: {
      sort_order: true,
    },
  });

  const nextSortOrder = (lastCategory._max.sort_order ?? -1) + 1;

  return db.categories.create({
    data: {
      name: data.name,
      image: data.image ?? null,
      is_active: data.is_active ?? true,
      sort_order: data.sort_order ?? nextSortOrder,
    },
  });
}

export async function updateCategory(id: number, data: UpdateCategoryInput) {
  return db.categories.update({
    where: { id },
    data,
  });
}

export async function reorderCategories(ids: number[]) {
  return db.$transaction(async (tx) => {
    const categories = await tx.categories.findMany({
      select: { id: true },
    });

    const existingIds = new Set(categories.map((category) => category.id));

    if (categories.length !== ids.length || ids.some((id) => !existingIds.has(id))) {
      throw new CategoryOrderError();
    }

    for (const [index, id] of ids.entries()) {
      await tx.categories.update({
        where: { id },
        data: { sort_order: index },
      });
    }

    return { updated: ids.length };
  });
}

export class CategoryOrderError extends Error {
  constructor() {
    super("Category list has changed. Refresh and try again.");
  }
}

export async function deleteCategory(id: number) {
  return db.$transaction(async (tx) => {
    const category = await tx.categories.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!category) {
      throw new CategoryNotFoundError();
    }

    const [productsCount, subcategoriesCount] = await Promise.all([
      tx.products.count({
        where: { category_id: id },
      }),
      tx.subcategories.count({
        where: { category_id: id },
      }),
    ]);

    if (productsCount > 0 || subcategoriesCount > 0) {
      throw new CategoryHasRelationsError();
    }

    await tx.categories.delete({
      where: { id },
    });

    return { deleted: true };
  });
}

export class CategoryNotFoundError extends Error {
  constructor() {
    super("Category not found");
  }
}

export class CategoryHasRelationsError extends Error {
  constructor() {
    super("Cannot delete a category that contains products or subcategories.");
  }
}
