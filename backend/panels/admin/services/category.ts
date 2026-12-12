import * as queries from "../queries/category";
import type { CreateCategoryInput, UpdateCategoryInput } from "../types/category";

export class CategoryValidationError extends Error {}

const allowedFields = ["name", "image", "is_active", "sort_order"];

function validateId(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new CategoryValidationError("Invalid category ID");
  }
}

function validateCategoryData(input: unknown, creating: boolean): UpdateCategoryInput {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new CategoryValidationError("Invalid category data");
  }

  const data = input as Record<string, unknown>;
  const result: UpdateCategoryInput = {};

  for (const key of Object.keys(data)) {
    if (!allowedFields.includes(key)) {
      throw new CategoryValidationError(`Unknown field: ${key}`);
    }
  }

  if (creating || data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim() || data.name.trim().length > 100) {
      throw new CategoryValidationError("Invalid category name");
    }

    result.name = data.name.trim();
  }

  if (data.image !== undefined) {
    if (data.image !== null && (typeof data.image !== "string" || !data.image.trim())) {
      throw new CategoryValidationError("Invalid category image");
    }

    result.image = data.image as string | null;
  }

  if (data.is_active !== undefined) {
    if (typeof data.is_active !== "boolean") {
      throw new CategoryValidationError("Invalid category visibility");
    }

    result.is_active = data.is_active;
  }

  if (data.sort_order !== undefined) {
    if (typeof data.sort_order !== "number" || !Number.isSafeInteger(data.sort_order) || data.sort_order < 0) {
      throw new CategoryValidationError("Invalid category sort order");
    }

    result.sort_order = data.sort_order;
  }

  return result;
}

export async function getCategories() {
  return queries.getCategories();
}

export async function getCategoryById(id: number) {
  validateId(id);
  return queries.getCategoryById(id);
}

export async function createCategory(data: CreateCategoryInput) {
  const validated = validateCategoryData(data, true) as CreateCategoryInput;
  return queries.createCategory(validated);
}

export async function updateCategory(id: number, data: UpdateCategoryInput) {
  validateId(id);

  const validated = validateCategoryData(data, false);
  return queries.updateCategory(id, validated);
}

export async function updateCategoryVisibility(id: number, isActive: boolean) {
  validateId(id);

  if (typeof isActive !== "boolean") {
    throw new CategoryValidationError("Invalid category visibility");
  }

  return queries.updateCategory(id, {
    is_active: isActive,
  });
}

export async function reorderCategories(ids: number[]) {
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.some((id) => !Number.isSafeInteger(id) || id <= 0) ||
    new Set(ids).size !== ids.length
  ) {
    throw new CategoryValidationError("Invalid category IDs");
  }

  try {
    return await queries.reorderCategories(ids);
  } catch (error) {
    if (error instanceof queries.CategoryOrderError) {
      throw new CategoryValidationError(error.message);
    }

    throw error;
  }
}

export async function deleteCategory(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new CategoryValidationError("Invalid category ID");
  }

  return queries.deleteCategory(id);
}
