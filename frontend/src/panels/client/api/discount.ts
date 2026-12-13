import { API_URL as API_BASE_URL } from "../../../config/api";
export async function getDiscounts(gender?: "men" | "women") {
  try {
    const url = gender ? `${API_BASE_URL}/discounts?gender=${gender}` : `${API_BASE_URL}/discounts`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(error);
  }
}
