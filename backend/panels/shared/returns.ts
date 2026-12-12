import { prisma as db } from "../../db";
export class ReturnConflict extends Error {}
export async function createReturnRequest(orderId: number, reason: string, userId?: number) {
  return db.$transaction(async (tx) => {
    const [order] = await tx.$queryRaw<
      { id: number; user_id: number | null; status: string }[]
    >`SELECT id,user_id,status FROM orders WHERE id=${orderId} FOR UPDATE`;
    if (!order || (userId !== undefined && order.user_id !== userId)) throw new ReturnConflict("Order not found");
    if (!["shipped", "delivered"].includes(order.status))
      throw new ReturnConflict("Return requires a shipped or delivered order");
    if (
      await tx.order_return_requests.findFirst({
        where: { order_id: orderId, status: { in: ["requested", "approved", "received"] } },
      })
    )
      throw new ReturnConflict("A return already exists for this order");
    return tx.order_return_requests.create({ data: { order_id: orderId, reason, status: "requested" } });
  });
}
