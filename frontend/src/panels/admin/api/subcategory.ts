import { API_URL as API_BASE_URL } from "../../../config/api";
const API_URL = `${API_BASE_URL}/api/admin`;

export interface Subcategory {
  id: number;
  name: string;
  category_id: number;
  image?: string | null;
  is_active: boolean;
  sort_order: number;
  _count: {
    products: number;
  };
  categories?: {
    id: number;
    name: string;
  };
}

export interface CreateSubcategoryInput {
  name: string;
  category_id: number;
  image?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export type UpdateSubcategoryInput = Partial<CreateSubcategoryInput>;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  if (!response.ok) {
    const result: unknown = await response.json().catch(() => null);

    let errorMessage = `Request failed (${response.status})`;

    if (result && typeof result === "object" && "error" in result) {
      const error = (result as { error?: unknown }).error;

      if (typeof error === "string") {
        errorMessage = error;
      }
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const getSubcategories = () => request<Subcategory[]>("/subcategories");

export const getSubcategory = (id: number) => request<Subcategory>(`/subcategories/${id}`);

export const createSubcategory = (data: CreateSubcategoryInput) =>
  request<Subcategory>("/subcategories", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateSubcategory = (id: number, data: UpdateSubcategoryInput) =>
  request<Subcategory>(`/subcategories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const updateSubcategoryVisibility = (id: number, active: boolean) =>
  request<Subcategory>(`/subcategories/${id}/visibility`, {
    method: "PATCH",
    body: JSON.stringify({ is_active: active }),
  });

export const reorderSubcategories = (ids: number[]) =>
  request<{ updated: number }>("/subcategories/reorder", {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });

export const deleteSubcategory = (id: number) =>
  request<{ deleted: boolean }>(`/subcategories/${id}`, {
    method: "DELETE",
  });
