import * as queries from "../queries/subcategory";
import type { CreateSubcategoryInput, UpdateSubcategoryInput } from "../types/subcategory";

export class SubcategoryValidationError extends Error {}

const allowedFields = ["name", "category_id", "image", "is_active", "sort_order"];

function validateId(id: unknown): asserts id is number {
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0) {
    throw new SubcategoryValidationError("Invalid ID");
  }
}

function validateData(input: unknown, creating: boolean): UpdateSubcategoryInput {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new SubcategoryValidationError("Invalid subcategory data");
  }

  const data = input as Record<string, unknown>;
  const result: UpdateSubcategoryInput = {};

  for (const key of Object.keys(data)) {
    if (!allowedFields.includes(key)) {
      throw new SubcategoryValidationError(`Unknown field: ${key}`);
    }
  }

  if (creating || data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim() || data.name.trim().length > 100) {
      throw new SubcategoryValidationError("Invalid subcategory name");
    }

    result.name = data.name.trim();
  }

  if (creating || data.category_id !== undefined) {
    validateId(data.category_id);
    result.category_id = data.category_id;
  }

  if (data.image !== undefined) {
    if (data.image !== null && (typeof data.image !== "string" || !data.image.trim())) {
      throw new SubcategoryValidationError("Invalid image");
    }

    result.image = data.image as string | null;
  }

  if (data.is_active !== undefined) {
    if (typeof data.is_active !== "boolean") {
      throw new SubcategoryValidationError("Invalid visibility");
    }

    result.is_active = data.is_active;
  }

  if (data.sort_order !== undefined) {
    if (typeof data.sort_order !== "number" || !Number.isSafeInteger(data.sort_order) || data.sort_order < 0) {
      throw new SubcategoryValidationError("Invalid sort order");
    }

    result.sort_order = data.sort_order;
  }

  return result;
}

export async function getSubcategories(categoryId?: number) {
  if (categoryId !== undefined) validateId(categoryId);
  return queries.getSubcategories(categoryId);
}

export async function getSubcategoryById(id: number) {
  validateId(id);
  return queries.getSubcategoryById(id);
}

export async function createSubcategory(input: CreateSubcategoryInput) {
  const data = validateData(input, true) as CreateSubcategoryInput;

  const category = await queries.categoryExists(data.category_id);

  if (!category) {
    throw new SubcategoryValidationError("Category does not exist");
  }

  return queries.createSubcategory(data);
}

export async function updateSubcategory(id: number, input: UpdateSubcategoryInput) {
  validateId(id);

  const data = validateData(input, false);

  if (data.category_id !== undefined) {
    const category = await queries.categoryExists(data.category_id);

    if (!category) {
      throw new SubcategoryValidationError("Category does not exist");
    }
  }

  try {
    return await queries.updateSubcategory(id, data);
  } catch (error) {
    if (error instanceof queries.SubcategoryRelationError) {
      throw new SubcategoryValidationError(error.message);
    }

    throw error;
  }
}

export async function updateSubcategoryVisibility(id: number, isActive: boolean) {
  validateId(id);

  if (typeof isActive !== "boolean") {
    throw new SubcategoryValidationError("Invalid visibility");
  }

  return queries.updateSubcategory(id, {
    is_active: isActive,
  });
}

export async function reorderSubcategories(categoryId: number, ids: number[]) {
  validateId(categoryId);

  if (
    !Array.isArray(ids) ||
    ids.some((id) => !Number.isSafeInteger(id) || id <= 0) ||
    new Set(ids).size !== ids.length
  ) {
    throw new SubcategoryValidationError("Invalid subcategory IDs");
  }

  try {
    return await queries.reorderSubcategories(categoryId, ids);
  } catch (error) {
    if (error instanceof queries.SubcategoryRelationError) {
      throw new SubcategoryValidationError(error.message);
    }

    throw error;
  }
}

export async function deleteSubcategory(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new SubcategoryValidationError("Invalid subcategory ID");
  }

  return queries.deleteSubcategory(id);
}
