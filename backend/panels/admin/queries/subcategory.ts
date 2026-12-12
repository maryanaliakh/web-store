import { prisma as db } from "../../../db";
import type { CreateSubcategoryInput, UpdateSubcategoryInput } from "../types/subcategory";

export class SubcategoryRelationError extends Error {}

export async function getSubcategories(categoryId?: number) {
  return db.subcategories.findMany({
    where: categoryId !== undefined ? { category_id: categoryId } : undefined,
    orderBy: [{ sort_order: "asc" }, { id: "asc" }],
    include: {
      categories: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          products: true,
        },
      },
    },
  });
}

export async function getSubcategoryById(id: number) {
  return db.subcategories.findUnique({
    where: { id },
    include: {
      categories: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          products: true,
        },
      },
    },
  });
}

export async function categoryExists(id: number) {
  return db.categories.findUnique({
    where: { id },
    select: { id: true },
  });
}

export async function createSubcategory(data: CreateSubcategoryInput) {
  return db.subcategories.create({
    data: {
      name: data.name,
      category_id: data.category_id,
      image: data.image ?? null,
      is_active: data.is_active ?? true,
      sort_order: data.sort_order ?? 0,
    },
  });
}

export async function updateSubcategory(id: number, data: UpdateSubcategoryInput) {
  return db.$transaction(async (tx) => {
    const existing = await tx.subcategories.findUniqueOrThrow({
      where: { id },
      select: { category_id: true },
    });

    if (data.category_id !== undefined && data.category_id !== existing.category_id) {
      const productsCount = await tx.products.count({
        where: { subcategory_id: id },
      });

      if (productsCount > 0) {
        throw new SubcategoryRelationError("Cannot move a subcategory that contains products");
      }
    }

    return tx.subcategories.update({
      where: { id },
      data,
    });
  });
}

export async function reorderSubcategories(categoryId: number, ids: number[]) {
  return db.$transaction(async (tx) => {
    const existing = await tx.subcategories.findMany({
      where: { category_id: categoryId },
      select: { id: true },
    });

    const existingIds = new Set(existing.map((item) => item.id));

    if (existing.length !== ids.length || ids.some((id) => !existingIds.has(id))) {
      throw new SubcategoryRelationError("Subcategory list has changed. Refresh and try again.");
    }

    for (const [index, id] of ids.entries()) {
      await tx.subcategories.update({
        where: { id, category_id: categoryId },
        data: { sort_order: index },
      });
    }

    return { updated: ids.length };
  });
}

export class SubcategoryNotFoundError extends Error {
  constructor() {
    super("Subcategory not found");
  }
}

export class SubcategoryHasProductsError extends Error {
  constructor() {
    super("Cannot delete a subcategory containing products.");
  }
}

export async function deleteSubcategory(id: number) {
  return db.$transaction(async (tx) => {
    const subcategory = await tx.subcategories.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!subcategory) {
      throw new SubcategoryNotFoundError();
    }

    const productsCount = await tx.products.count({
      where: { subcategory_id: id },
    });

    if (productsCount > 0) {
      throw new SubcategoryHasProductsError();
    }

    await tx.subcategories.delete({
      where: { id },
    });

    return { deleted: true };
  });
}
