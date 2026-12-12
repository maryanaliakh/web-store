export interface ProductFilters {
  search?: string;
  categoryId?: number;
  stock?: "all" | "available" | "low" | "out";
  status?: "all" | ProductStatus;
  sort?: "default" | "price-asc" | "price-desc" | "name-asc" | "name-desc";
  page?: number;
  limit?: number;
}

export interface ProductParams {
  search: string;
  categoryId?: number;
  stock: "all" | "available" | "low" | "out";
  status?: ProductStatus;
  sort: "default" | "price-asc" | "price-desc" | "name-asc" | "name-desc";
  page: number;
  limit: number;
}

export interface Product {
  id: number;
  name: string;
  subtitle: string | null;
  price: number;
  category: string;
  categoryId: number;
  image: string | null;
  stock: number;
  status: ProductStatus;
}

export interface Category {
  id: number;
  name: string;
}

export interface ProductPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductResponse {
  products: Product[];
  pagination: ProductPagination;
}

// Add Product

export interface CreateProductImage {
  image_url: string;
  color?: string | null;
}

export interface CreateProductVariant {
  size: string;
  color: string;
  stock: number;
}

export interface CreateProductInput {
  name: string;
  subtitle?: string | null;
  price: string;
  category_id: number;
  subcategory_id?: number | null;
  collection_id?: number | null;
  discount_id?: number | null;
  gender_id?: number | null;
  description?: string | null;
  material?: string | null;
  care?: string | null;
  origin?: string | null;
  images: CreateProductImage[];
  variants: CreateProductVariant[];
  status?: ProductStatus;
}

export interface UpdateProductImage {
  id?: number;
  image_url: string;
  color?: string | null;
  sort_order?: number;
}

export interface UpdateProductVariant {
  id?: number;
  size: string;
  color: string;
  stock: number;
}

export type UpdateProductInput = Partial<Omit<CreateProductInput, "images" | "variants">> & {
  images?: UpdateProductImage[];
  variants?: UpdateProductVariant[];
  status?: ProductStatus;
};

export type ProductStatus = "draft" | "published" | "archived";
