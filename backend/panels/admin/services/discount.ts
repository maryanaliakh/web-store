import * as queries from "../queries/discount";
import type { DiscountInput } from "../types/discount";

export class DiscountValidationError extends Error {}

export function validateId(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) throw new DiscountValidationError("Invalid discount ID");
}

function validateDiscount(input: unknown): DiscountInput {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new DiscountValidationError("Invalid discount");
  }

  const raw = input as Record<string, unknown>;
  const allowed = ["name", "percentage", "start_date", "end_date", "product_ids"];
  if (Object.keys(raw).some((key) => !allowed.includes(key))) {
    throw new DiscountValidationError("Unknown discount field");
  }

  if (typeof raw.name !== "string" || !raw.name.trim() || raw.name.trim().length > 100) {
    throw new DiscountValidationError("Name must contain 1–100 characters");
  }

  const percentage = Number(raw.percentage);
  if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
    throw new DiscountValidationError("Percentage must be between 0 and 100");
  }

  if (typeof raw.start_date !== "string" || typeof raw.end_date !== "string") {
    throw new DiscountValidationError("Dates must be strings");
  }
  const start = new Date(raw.start_date);
  const end = new Date(raw.end_date);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || start >= end) {
    throw new DiscountValidationError("End date must be after start date");
  }

  const ids = raw.product_ids;
  if (!Array.isArray(ids) || ids.length > 10000 || ids.some((id) => !Number.isSafeInteger(id) || id <= 0)) {
    throw new DiscountValidationError("Invalid product IDs");
  }

  return {
    name: raw.name.trim(),
    percentage,
    start_date: start,
    end_date: end,
    product_ids: [...new Set(ids as number[])],
  };
}

export async function getDiscounts() {
  return queries.getDiscounts();
}
export async function getDiscountProducts() {
  return queries.getDiscountProducts();
}
export async function createDiscount(input: unknown) {
  return queries.createDiscount(validateDiscount(input));
}
export async function updateDiscount(id: number, input: unknown) {
  validateId(id);
  return queries.updateDiscount(id, validateDiscount(input));
}
export async function deleteDiscount(id: number) {
  validateId(id);
  return queries.deleteDiscount(id);
}
