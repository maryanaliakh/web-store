import { prisma as db } from "../../../db";
import type {
  GeneralSettings,
  GeneralSettingsInput,
  ShippingInput,
  PaymentInput,
  ReturnPolicyInput,
} from "../types/settings";

export class SettingsNotFoundError extends Error {
  constructor(message = "Settings record not found") {
    super(message);
  }
}

export class CurrencyLockedError extends Error {}

export async function getGeneralSettings() {
  const rows = await db.$queryRaw<GeneralSettings[]>`
        SELECT id, store_name, support_email, support_phone, currency, timezone,
               announcement, maintenance_mode,
               (EXISTS(SELECT 1 FROM products) OR EXISTS(SELECT 1 FROM orders) OR EXISTS(SELECT 1 FROM shipping_options WHERE price<>0) OR EXISTS(SELECT 1 FROM return_options WHERE price<>0)) AS currency_locked
        FROM store_settings WHERE id = 1
    `;
  if (!rows.length) throw new SettingsNotFoundError("Apply the admin_modules.sql migration");
  return rows[0];
}

export async function updateGeneralSettings(data: GeneralSettingsInput) {
  return db.$transaction(async (tx) => {
    const current = (
      await tx.$queryRaw<{ currency: string }[]>`SELECT currency FROM store_settings WHERE id=1 FOR UPDATE`
    )[0];
    if (!current) throw new SettingsNotFoundError();
    if (current.currency !== data.currency) {
      await tx.$executeRaw`LOCK TABLE products, orders, shipping_options, return_options IN SHARE ROW EXCLUSIVE MODE`;
      const [{ locked }] = await tx.$queryRaw<
        { locked: boolean }[]
      >`SELECT (EXISTS(SELECT 1 FROM products) OR EXISTS(SELECT 1 FROM orders) OR EXISTS(SELECT 1 FROM shipping_options WHERE price<>0) OR EXISTS(SELECT 1 FROM return_options WHERE price<>0)) AS locked`;
      if (locked)
        throw new CurrencyLockedError(
          "Currency cannot be relabelled after prices or orders exist. A dedicated conversion migration is required."
        );
    }
    const [row] = await tx.$queryRaw<GeneralSettings[]>`
            UPDATE store_settings SET store_name=${data.store_name},support_email=${data.support_email},support_phone=${data.support_phone},currency=${data.currency},timezone=${data.timezone},announcement=${data.announcement},maintenance_mode=${data.maintenance_mode},updated_at=NOW() WHERE id=1
            RETURNING id,store_name,support_email,support_phone,currency,timezone,announcement,maintenance_mode`;
    return row;
  });
}

export async function getSettings() {
  const [general, shipping, payments, returns] = await Promise.all([
    getGeneralSettings(),
    db.$queryRaw<
      (ShippingInput & { id: number })[]
    >`SELECT id,name,description,price,delivery_time,is_active FROM shipping_options ORDER BY id`,
    db.payment_methods.findMany({ orderBy: [{ display_order: "asc" }, { id: "asc" }] }),
    db.return_policy.findMany({ orderBy: { id: "asc" } }),
  ]);
  return {
    general,
    shipping: shipping.map((item) => ({ ...item, price: Number(item.price) })),
    payments,
    returns,
  };
}

export async function createShipping(data: ShippingInput) {
  const [result] = await db.$queryRaw<
    (ShippingInput & { id: number })[]
  >`INSERT INTO shipping_options(name,description,price,delivery_time,is_active) VALUES(${data.name},${data.description},${data.price},${data.delivery_time},${data.is_active}) RETURNING id,name,description,price,delivery_time,is_active`;
  return { ...result, price: Number(result.price) };
}

export async function updateShipping(id: number, data: ShippingInput) {
  const [result] = await db.$queryRaw<
    (ShippingInput & { id: number })[]
  >`UPDATE shipping_options SET name=${data.name},description=${data.description},price=${data.price},delivery_time=${data.delivery_time},is_active=${data.is_active} WHERE id=${id} RETURNING id,name,description,price,delivery_time,is_active`;
  if (!result) throw new SettingsNotFoundError("Shipping method not found");
  return { ...result, price: Number(result.price) };
}

export async function createPayment(data: PaymentInput) {
  return db.payment_methods.create({ data });
}

export async function updatePayment(id: number, data: PaymentInput) {
  const exists = await db.payment_methods.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw new SettingsNotFoundError("Payment method not found");
  return db.payment_methods.update({ where: { id }, data });
}

export async function createReturnPolicy(data: ReturnPolicyInput) {
  return db.return_policy.create({ data });
}

export async function updateReturnPolicy(id: number, data: ReturnPolicyInput) {
  const exists = await db.return_policy.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw new SettingsNotFoundError("Return policy not found");
  return db.return_policy.update({ where: { id }, data });
}
