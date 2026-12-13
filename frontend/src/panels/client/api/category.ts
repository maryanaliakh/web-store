import { API_URL as API_BASE_URL } from "../../../config/api";
export async function getCategories(gender?: "men" | "women") {
  try {
    const url = gender ? `${API_BASE_URL}/categories?gender=${gender}` : `${API_BASE_URL}/categories`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
}
