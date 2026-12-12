import { prisma } from "../../../db";
export type ShippingOption = { id: number; name: string; description: string; price: unknown; delivery_time: string };
export async function getShippingOptions() {
  return prisma.$queryRaw<
    ShippingOption[]
  >`SELECT id,name,description,price,delivery_time FROM shipping_options WHERE is_active=true ORDER BY id`;
}
