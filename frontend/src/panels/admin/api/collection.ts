const API_BASE = "/api/admin";

export interface CollectionProduct {
  id: number;
  name: string;
  price: number | string;
  collection_id: number | null;
}

export interface Collection {
  products?: { id: number }[];
  id: number;
  name: string;
  image_1: string | null;
  image_2: string | null;
  image_3: string | null;
  is_active: boolean;
  sort_order: number;
  _count: {
    products: number;
  };
}

export interface CollectionInput {
  product_ids?: number[];
  name: string;
  image_1: string | null;
  image_2: string | null;
  image_3: string | null;
  is_active: boolean;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  if (!response.ok) {
    const result: unknown = await response.json().catch(() => null);

    const details = result && typeof result === "object" ? (result as { message?: string; error?: string }) : null;

    throw new Error(details?.message ?? details?.error ?? `Request failed (${response.status})`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const getCollections = () => request<Collection[]>("/collections");

export const getCollection = (id: number) => request<Collection>(`/collections/${id}`);

export const createCollection = (data: CollectionInput) =>
  request<Collection>("/collections", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCollection = (id: number, data: Partial<CollectionInput>) =>
  request<Collection>(`/collections/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const updateCollectionVisibility = (id: number, active: boolean) =>
  request<Collection>(`/collections/${id}/visibility`, {
    method: "PATCH",
    body: JSON.stringify({ is_active: active }),
  });

export const reorderCollections = (ids: number[]) =>
  request<{ updated: number }>("/collections/reorder", {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });

export const deleteCollection = (id: number) =>
  request<{ deleted: boolean }>(`/collections/${id}`, {
    method: "DELETE",
  });

export const uploadCollectionImage = (file: File) => {
  const formData = new FormData();
  formData.append("image", file);

  return request<{ url: string }>("/collections/upload-image", {
    method: "POST",
    body: formData,
  });
};

export const getCollectionProducts = () => request<CollectionProduct[]>("/collections/products");
