import { prisma as db } from "../../db";
import { transporter } from "../../clients/mailer";
export async function notifyOrder(
  kind: "order_confirmation" | "status_notification",
  order: { id: number; customer_email: string; status: string }
) {
  try {
    const settings = (
      await db.$queryRaw<
        { order_confirmation: boolean; status_notification: boolean }[]
      >`SELECT order_confirmation,status_notification FROM shop_notification_settings WHERE id=1`
    )[0];
    if (!settings?.[kind]) return;
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: order.customer_email,
      subject: `Order #${order.id}`,
      text:
        kind === "order_confirmation"
          ? `Your order #${order.id} has been received.`
          : `Your order #${order.id} is now ${order.status}.`,
    });
  } catch (error) {
    console.error("Order email failed", error);
  }
}
