import { API_URL as API_BASE_URL } from "../../../config/api";
export interface Category {
  id: number;
  name: string;
  image: string | null;
  is_active: boolean;
  sort_order: number;
  _count: {
    products: number;
    subcategories: number;
  };
}

export interface CreateCategoryInput {
  name: string;
  image?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  image?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface UploadedCategoryImage {
  key: string;
  url: string;
}

const API_URL = `${API_BASE_URL}/api/admin`;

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
    const error = await response.json().catch(() => null);

    throw new Error(error?.message ?? `Response status: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getCategories() {
  return request<Category[]>("/categories");
}

export async function getCategory(id: number) {
  return request<
    Category & {
      subcategories: {
        id: number;
        name: string;
        category_id: number;
        image: string | null;
        is_active: boolean;
        sort_order: number;
      }[];
    }
  >(`/categories/${id}`);
}

export async function createCategory(data: CreateCategoryInput) {
  return request<Category>("/categories", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateCategory(id: number, data: UpdateCategoryInput) {
  return request<Category>(`/categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function updateCategoryVisibility(id: number, isActive: boolean) {
  return request<Category>(`/categories/${id}/visibility`, {
    method: "PATCH",
    body: JSON.stringify({ is_active: isActive }),
  });
}

export async function reorderCategories(ids: number[]) {
  return request<{ updated: number }>("/categories/reorder", {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });
}

export async function uploadCategoryImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/categories/upload-image`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message ?? "Failed to upload category image");
  }

  return response.json() as Promise<UploadedCategoryImage>;
}

export const deleteCategory = (id: number) =>
  request<{ deleted: boolean }>(`/categories/${id}`, {
    method: "DELETE",
  });
