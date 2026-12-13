import { API_URL as API_BASE_URL } from "../../../config/api";
import type { ShippingOption } from "../store/shipping/types.ts";

export async function getShippingOptions(): Promise<ShippingOption[]> {
  const response = await fetch(`${API_BASE_URL}/api/shipping-options`);

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Shipping error ${response.status}: ${message}`);
  }

  return response.json();
}
