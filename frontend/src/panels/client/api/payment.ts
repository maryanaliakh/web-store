import { API_URL as API_BASE_URL } from "../../../config/api";
import type { PaymentMethod } from "../store/payment/types.ts";

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  const response = await fetch(`${API_BASE_URL}/api/payment-methods`);

  if (!response.ok) {
    throw new Error("Could not load payment methods");
  }

  return response.json();
}
