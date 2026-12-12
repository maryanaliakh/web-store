import * as queries from "../queries/settings";
import type { GeneralSettingsInput, ShippingInput, PaymentInput, ReturnPolicyInput } from "../types/settings";

export class SettingsValidationError extends Error {}

function record(input: unknown, fields: string[]) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new SettingsValidationError("Invalid settings data");
  }
  const raw = input as Record<string, unknown>;
  if (Object.keys(raw).some((key) => !fields.includes(key))) {
    throw new SettingsValidationError("Unknown settings field");
  }
  return raw;
}

function stringField(value: unknown, label: string, max: number, required = true) {
  if (typeof value !== "string") throw new SettingsValidationError(`Invalid ${label}`);
  const text = value.trim();
  if ((required && !text) || text.length > max) throw new SettingsValidationError(`Invalid ${label}`);
  return text;
}

function nonNegativeNumber(value: unknown, label: string, integer = false) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 100000 || (integer && !Number.isSafeInteger(number))) {
    throw new SettingsValidationError(`Invalid ${label}`);
  }
  return number;
}

export function validateId(id: number) {
  if (!Number.isSafeInteger(id) || id < 1) throw new SettingsValidationError("Invalid ID");
}

function validateGeneral(input: unknown): GeneralSettingsInput {
  const raw = record(input, [
    "store_name",
    "support_email",
    "support_phone",
    "currency",
    "timezone",
    "announcement",
    "maintenance_mode",
  ]);
  const store_name = stringField(raw.store_name, "store name", 100);
  const support_email = stringField(raw.support_email, "support email", 255);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(support_email)) throw new SettingsValidationError("Invalid support email");
  const support_phone = stringField(raw.support_phone, "support phone", 30, false);
  const announcement = stringField(raw.announcement, "announcement", 300, false);
  if (typeof raw.currency !== "string" || !["PLN", "EUR", "USD", "GBP", "UAH"].includes(raw.currency))
    throw new SettingsValidationError("Unsupported currency");
  if (raw.timezone !== "Europe/Warsaw") throw new SettingsValidationError("Only Europe/Warsaw is supported");
  if (typeof raw.maintenance_mode !== "boolean") throw new SettingsValidationError("Invalid maintenance mode");
  return {
    store_name,
    support_email,
    support_phone,
    announcement,
    currency: raw.currency,
    timezone: "Europe/Warsaw",
    maintenance_mode: raw.maintenance_mode,
  };
}

function validateShipping(input: unknown): ShippingInput {
  const raw = record(input, ["name", "description", "price", "delivery_time", "is_active"]);
  if (typeof raw.is_active !== "boolean") throw new SettingsValidationError("Invalid shipping status");
  return {
    name: stringField(raw.name, "name", 100),
    description: stringField(raw.description, "description", 2000, false),
    price: Math.round(nonNegativeNumber(raw.price, "price") * 100) / 100,
    delivery_time: stringField(raw.delivery_time, "delivery time", 100),
    is_active: raw.is_active,
  };
}

function validatePayment(input: unknown): PaymentInput {
  const raw = record(input, ["name", "description", "is_active", "display_order"]);
  if (typeof raw.is_active !== "boolean") throw new SettingsValidationError("Invalid payment status");
  return {
    name: stringField(raw.name, "name", 50),
    description: stringField(raw.description, "description", 1000, false),
    is_active: raw.is_active,
    display_order: nonNegativeNumber(raw.display_order, "display order", true),
  };
}

function validateReturn(input: unknown): ReturnPolicyInput {
  const raw = record(input, ["title", "description"]);
  return {
    title: stringField(raw.title, "title", 150),
    description: stringField(raw.description, "description", 10000),
  };
}

export async function getSettings() {
  return queries.getSettings();
}
export async function updateGeneralSettings(input: unknown) {
  const data = validateGeneral(input);
  try {
    return await queries.updateGeneralSettings(data);
  } catch (error) {
    if (error instanceof queries.CurrencyLockedError) throw new SettingsValidationError(error.message);
    throw error;
  }
}
export async function createShipping(input: unknown) {
  return queries.createShipping(validateShipping(input));
}
export async function updateShipping(id: number, input: unknown) {
  validateId(id);
  return queries.updateShipping(id, validateShipping(input));
}
export async function createPayment(input: unknown) {
  return queries.createPayment(validatePayment(input));
}
export async function updatePayment(id: number, input: unknown) {
  validateId(id);
  return queries.updatePayment(id, validatePayment(input));
}
export async function createReturnPolicy(input: unknown) {
  return queries.createReturnPolicy(validateReturn(input));
}
export async function updateReturnPolicy(id: number, input: unknown) {
  validateId(id);
  return queries.updateReturnPolicy(id, validateReturn(input));
}
