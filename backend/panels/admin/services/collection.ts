import * as queries from "../queries/collection";
import type { CreateCollectionInput, UpdateCollectionInput } from "../types/collection";

export class CollectionValidationError extends Error {}

function validateId(id: unknown): asserts id is number {
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0) {
    throw new CollectionValidationError("Invalid ID");
  }
}

function validateIds(ids: unknown): asserts ids is number[] {
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    ids.some((id) => !Number.isSafeInteger(id) || id <= 0) ||
    new Set(ids).size !== ids.length
  ) {
    throw new CollectionValidationError("Invalid IDs");
  }
}

function validateData(input: unknown, creating: boolean): UpdateCollectionInput {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new CollectionValidationError("Invalid collection data");
  }

  const data = input as Record<string, unknown>;
  const result: UpdateCollectionInput = {};

  const allowed = ["name", "image_1", "image_2", "image_3", "is_active", "sort_order", "product_ids"];

  for (const key of Object.keys(data)) {
    if (!allowed.includes(key)) {
      throw new CollectionValidationError(`Unknown field: ${key}`);
    }
  }

  if (creating || data.name !== undefined) {
    if (typeof data.name !== "string" || !data.name.trim() || data.name.trim().length > 100) {
      throw new CollectionValidationError("Invalid collection name");
    }

    result.name = data.name.trim();
  }

  for (const key of ["image_1", "image_2", "image_3"] as const) {
    const value = data[key];

    if (value !== undefined) {
      if (value !== null && (typeof value !== "string" || !value.trim())) {
        throw new CollectionValidationError(`Invalid ${key}`);
      }

      result[key] = value as string | null;
    }
  }

  if (data.is_active !== undefined) {
    if (typeof data.is_active !== "boolean") {
      throw new CollectionValidationError("Invalid visibility");
    }
    result.is_active = data.is_active;
  }

  if (data.sort_order !== undefined) {
    if (typeof data.sort_order !== "number" || !Number.isSafeInteger(data.sort_order) || data.sort_order < 0) {
      throw new CollectionValidationError("Invalid sort order");
    }
    result.sort_order = data.sort_order;
  }

  if (data.product_ids !== undefined) {
    if (!Array.isArray(data.product_ids)) throw new CollectionValidationError("Invalid product IDs");
    if (data.product_ids.length) validateIds(data.product_ids);
    result.product_ids = data.product_ids;
  }
  return result;
}

export async function getCollectionProducts() {
  return queries.getCollectionProducts();
}

export async function getCollections() {
  return queries.getCollections();
}

export async function getCollectionById(id: number) {
  validateId(id);
  return queries.getCollectionById(id);
}

export async function createCollection(input: CreateCollectionInput) {
  const data = validateData(input, true) as CreateCollectionInput;
  return saveProducts(() => queries.createCollection(data));
}

export async function updateCollection(id: number, input: UpdateCollectionInput) {
  validateId(id);
  const data = validateData(input, false);
  return saveProducts(() => queries.updateCollection(id, data));
}

export async function reorderCollections(ids: number[]) {
  validateIds(ids);

  try {
    return await queries.reorderCollections(ids);
  } catch (error) {
    if (error instanceof queries.CollectionProductsError) {
      throw new CollectionValidationError(error.message);
    }
    throw error;
  }
}

export async function addProducts(collectionId: number, productIds: number[]) {
  validateId(collectionId);
  validateIds(productIds);

  try {
    return await queries.addProducts(collectionId, productIds);
  } catch (error) {
    if (error instanceof queries.CollectionProductsError) {
      throw new CollectionValidationError(error.message);
    }
    throw error;
  }
}

export async function removeProducts(collectionId: number, productIds: number[]) {
  validateId(collectionId);
  validateIds(productIds);
  return queries.removeProducts(collectionId, productIds);
}

export async function deleteCollection(id: number) {
  validateId(id);
  return queries.deleteCollection(id);
}

async function saveProducts<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof queries.CollectionProductsError) throw new CollectionValidationError(error.message);
    throw error;
  }
}
