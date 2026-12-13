import { API_URL as API_BASE_URL } from "../../../config/api";
import type { ProductFilters, UpdateProductInput } from "../store/product/types.ts";

const API_URL = `${API_BASE_URL}/api/admin`;

export async function getProducts(filters: ProductFilters = {}) {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set("search", filters.search);
  }

  if (filters.categoryId !== undefined) {
    params.set("categoryId", String(filters.categoryId));
  }

  if (filters.stock && filters.stock !== "all") {
    params.set("stock", filters.stock);
  }

  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }

  if (filters.sort && filters.sort !== "default") {
    params.set("sort", filters.sort);
  }

  params.set("page", String(filters.page ?? 1));
  params.set("limit", String(filters.limit ?? 10));

  const response = await fetch(`${API_URL}/products?${params.toString()}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to load products");
  }

  return response.json();
}

export async function getProduct(id: number) {
  const response = await fetch(`${API_URL}/product/${id}`, {
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Product not found");
    }

    throw new Error("Failed to load product");
  }

  return response.json();
}

export async function updateProduct(id: number, data: UpdateProductInput) {
  const response = await fetch(`${API_URL}/product/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(error?.message ?? "Failed to update product");
  }

  return response.json();
}

export async function getProductOptions() {
  const response = await fetch(`${API_URL}/products/options`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to load product options");
  }

  return response.json();
}

export async function deleteProductImage(productId: number, imageId: number): Promise<void> {
  const response = await fetch(`${API_URL}/product/${productId}/image/${imageId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to delete product image");
  }
}

export async function deleteProductVariant(productId: number, variantId: number): Promise<void> {
  const response = await fetch(`${API_URL}/product/${productId}/variant/${variantId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to delete product variant");
  }
}

export async function createProduct(data: UpdateProductInput) {
  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.message ?? "Failed to create product");
  }

  return response.json();
}

export async function uploadProductImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_URL}/products/upload-image`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? "Failed to upload image");
  }

  return result.url;
}

export type BulkProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export async function updateProductsStatus(ids: number[], status: BulkProductStatus): Promise<number> {
  const response = await fetch("/api/admin/product/bulk/status", {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ids, status }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed to update products");
  }

  return result.updated;
}

export async function deleteProducts(ids: number[]): Promise<number> {
  const response = await fetch("/api/admin/product/bulk/delete", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ids }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Failed to delete products");
  }

  return result.deleted;
}
