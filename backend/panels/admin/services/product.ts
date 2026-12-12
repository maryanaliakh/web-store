import type { ProductFilters, UpdateProductInput } from "../types/product";
import { prisma } from "../../../db";
import * as queries from "../queries/product";
import type { CreateProductInput } from "../types/product";
import { validateBulkProductIds } from "../helpers/product";

export class ProductValidationError extends Error {}

export async function createProduct(data: CreateProductInput) {
  if (!data || typeof data !== "object") {
    throw new ProductValidationError("Invalid product data");
  }

  if (typeof data.name !== "string" || !data.name.trim() || data.name.length > 150) {
    throw new ProductValidationError("Invalid product name");
  }

  if (typeof data.price !== "string" || !/^\d{1,8}(\.\d{1,2})?$/.test(data.price)) {
    throw new ProductValidationError("Invalid product price");
  }

  if (!Number.isInteger(data.category_id) || data.category_id <= 0) {
    throw new ProductValidationError("Invalid category");
  }

  const category = await prisma.categories.findUnique({
    where: { id: data.category_id },
  });

  if (!category) {
    throw new ProductValidationError("Category does not exist");
  }

  if (
    data.subcategory_id != null &&
    (!Number.isInteger(data.subcategory_id) ||
      !(await prisma.subcategories.findFirst({
        where: {
          id: data.subcategory_id,
          category_id: data.category_id,
        },
      })))
  ) {
    throw new ProductValidationError("Subcategory does not belong to the selected category");
  }

  if (!Array.isArray(data.images) || data.images.length > 20) {
    throw new ProductValidationError("Invalid product images");
  }

  if (
    data.images.some(
      (image) =>
        !image ||
        typeof image.image_url !== "string" ||
        !image.image_url.trim() ||
        (image.color != null && (typeof image.color !== "string" || image.color.length > 50))
    )
  ) {
    throw new ProductValidationError("Invalid image data");
  }

  if (!Array.isArray(data.variants) || data.variants.length === 0 || data.variants.length > 100) {
    throw new ProductValidationError("Add between 1 and 100 product variants");
  }

  const variantKeys = new Set<string>();

  for (const variant of data.variants) {
    if (
      !variant ||
      typeof variant.size !== "string" ||
      !variant.size.trim() ||
      variant.size.length > 20 ||
      typeof variant.color !== "string" ||
      !variant.color.trim() ||
      variant.color.length > 50 ||
      !Number.isSafeInteger(variant.stock) ||
      variant.stock < 0
    ) {
      throw new ProductValidationError("Invalid product variant");
    }

    const key = JSON.stringify([variant.size, variant.color]);

    if (variantKeys.has(key)) {
      throw new ProductValidationError("Duplicate size and color combination");
    }

    variantKeys.add(key);
  }

  return queries.createProduct({
    ...data,
    name: data.name.trim(),
  });
}

export async function getProducts(filters: ProductFilters) {
  const search = typeof filters.search === "string" ? filters.search.trim() : "";

  const rawPage = Number(filters.page ?? 1);
  const rawLimit = Number(filters.limit ?? 10);
  const rawCategoryId = Number(filters.categoryId);

  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const limit = Number.isSafeInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;

  const categoryId = Number.isSafeInteger(rawCategoryId) && rawCategoryId > 0 ? rawCategoryId : undefined;

  const stock =
    filters.stock === "available" || filters.stock === "low" || filters.stock === "out" ? filters.stock : "all";

  const sort =
    filters.sort === "price-asc" ||
    filters.sort === "price-desc" ||
    filters.sort === "name-asc" ||
    filters.sort === "name-desc"
      ? filters.sort
      : "default";

  const status =
    filters.status === "draft" || filters.status === "published" || filters.status === "archived"
      ? filters.status
      : undefined;

  return queries.getProducts({
    search,
    categoryId,
    stock,
    sort,
    status,
    page,
    limit,
  });
}

export async function getProductCategories() {
  return queries.getProductCategories();
}

export async function getProductById(id: number) {
  return queries.getProductById(id);
}

export async function updateProduct(id: number, data: UpdateProductInput) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new ProductValidationError("Invalid product data");
  }

  if (data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim() || data.name.length > 150) {
      throw new ProductValidationError("Invalid product name");
    }
  }

  if (data.price !== undefined) {
    if (typeof data.price !== "string" || !/^\d{1,8}(\.\d{1,2})?$/.test(data.price)) {
      throw new ProductValidationError("Invalid product price");
    }
  }

  if (data.category_id !== undefined) {
    if (!Number.isSafeInteger(data.category_id) || data.category_id <= 0) {
      throw new ProductValidationError("Invalid category");
    }

    const category = await prisma.categories.findUnique({
      where: { id: data.category_id },
    });

    if (!category) {
      throw new ProductValidationError("Category does not exist");
    }
  }

  if (data.images !== undefined) {
    if (!Array.isArray(data.images) || data.images.length > 20) {
      throw new ProductValidationError("Invalid product images");
    }

    const imageIds = new Set<number>();

    for (const image of data.images) {
      if (
        !image ||
        typeof image.image_url !== "string" ||
        !image.image_url.trim() ||
        (image.color != null && (typeof image.color !== "string" || image.color.length > 50))
      ) {
        throw new ProductValidationError("Invalid image data");
      }

      if (image.id !== undefined) {
        if (!Number.isSafeInteger(image.id) || image.id <= 0 || imageIds.has(image.id)) {
          throw new ProductValidationError("Invalid or duplicate image ID");
        }

        imageIds.add(image.id);
      }
    }
  }

  if (data.variants !== undefined) {
    if (!Array.isArray(data.variants) || data.variants.length > 100) {
      throw new ProductValidationError("Invalid product variants");
    }

    const variantIds = new Set<number>();
    const variantKeys = new Set<string>();

    for (const variant of data.variants) {
      if (
        !variant ||
        typeof variant.size !== "string" ||
        !variant.size.trim() ||
        variant.size.length > 20 ||
        typeof variant.color !== "string" ||
        !variant.color.trim() ||
        variant.color.length > 50 ||
        !Number.isSafeInteger(variant.stock) ||
        variant.stock < 0
      ) {
        throw new ProductValidationError("Invalid product variant");
      }

      if (variant.id !== undefined) {
        if (!Number.isSafeInteger(variant.id) || variant.id <= 0 || variantIds.has(variant.id)) {
          throw new ProductValidationError("Invalid or duplicate variant ID");
        }

        variantIds.add(variant.id);
      }

      const key = JSON.stringify([variant.size, variant.color]);

      if (variantKeys.has(key)) {
        throw new ProductValidationError("Duplicate size and color combination");
      }

      variantKeys.add(key);
    }
  }

  try {
    return await queries.updateProduct(id, {
      ...data,
      ...(data.name !== undefined && {
        name: data.name.trim(),
      }),
    });
  } catch (error) {
    if (error instanceof queries.ProductRelationError) {
      throw new ProductValidationError(error.message);
    }

    throw error;
  }
}

export async function deleteProductImage(productId: number, imageId: number) {
  return queries.deleteProductImage(productId, imageId);
}

export async function deleteProductVariant(productId: number, variantId: number) {
  return queries.deleteProductVariant(productId, variantId);
}

export async function getProductOptions() {
  return queries.getProductOptions();
}

export async function updateProductsStatus(ids: number[], status: "draft" | "published" | "archived") {
  if (!validateBulkProductIds(ids)) {
    throw new ProductValidationError("Invalid product IDs");
  }

  if (!["draft", "published", "archived"].includes(status)) {
    throw new ProductValidationError("Invalid product status");
  }

  return queries.updateProductsStatus(ids, status);
}

export async function deleteProducts(ids: number[]) {
  if (!validateBulkProductIds(ids)) {
    throw new ProductValidationError("Invalid product IDs");
  }

  return queries.deleteProducts(ids);
}
