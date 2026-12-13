import { API_URL as API_BASE_URL } from "../../../config/api";
export async function getCollections(gender?: "men" | "women") {
  try {
    const url = gender ? `${API_BASE_URL}/collections?gender=${gender}` : `${API_BASE_URL}/collections`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(error);
  }
}

export async function getLatestCollection() {
  try {
    const response = await fetch(`${API_BASE_URL}/latest-collection`);

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(error);
  }
}
