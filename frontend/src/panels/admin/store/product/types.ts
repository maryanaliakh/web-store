import { UnknownAction } from "@reduxjs/toolkit";

export interface ProductOption {
  id: number;
  name: string;
}

export interface ProductSubcategoryOption extends ProductOption {
  category_id: number;
}

export interface ProductDiscountOption extends ProductOption {
  percentage: number;
  start_date: string;
  end_date: string;
}

export interface ProductOptions {
  categories: ProductOption[];
  subcategories: ProductSubcategoryOption[];
  genders: ProductOption[];
  collections: ProductOption[];
  discounts: ProductDiscountOption[];
}

export interface ProductImage {
  id: number;
  image_url: string;
  color: string | null;
}

export interface ProductVariant {
  id: number;
  size: string;
  color: string;
  stock: number;
}

export interface ProductRelation {
  id: number;
  name: string;
}

export interface ProductDetails {
  id: number;
  name: string;
  subtitle: string | null;
  price: number;
  description: string | null;
  material: string | null;
  care: string | null;
  origin: string | null;

  categoryId: number;
  category: ProductRelation;

  subcategoryId: number | null;
  subcategory: ProductRelation | null;

  collectionId: number | null;
  collection: ProductRelation | null;

  genderId: number | null;
  gender: ProductRelation | null;

  discountId: number | null;
  discount: ProductRelation | null;

  images: ProductImage[];
  variants: ProductVariant[];
  stock: number;
}

export type ProductStatus = "draft" | "published" | "archived";

export interface UpdateProductInput {
  name?: string;
  subtitle?: string | null;
  price?: string;
  category_id?: number;
  subcategory_id?: number | null;
  collection_id?: number | null;
  discount_id?: number | null;
  gender_id?: number | null;
  description?: string | null;
  material?: string | null;
  care?: string | null;
  origin?: string | null;
  status?: ProductStatus;
  images?: {
    id?: number;
    image_url: string;
    color?: string | null;
  }[];
  variants?: {
    id?: number;
    size: string;
    color: string;
    stock: number;
  }[];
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
  status?: ProductStatus;
}

export interface ProductFilters {
  search?: string;
  categoryId?: number;
  stock?: "all" | "available" | "low" | "out";
  sort?: "default" | "price-asc" | "price-desc" | "name-asc" | "name-desc";
  page?: number;
  limit?: number;
  status?: "all" | "draft" | "published" | "archived";
}

export interface ProductsState {
  data: Product[];
  loading: boolean;
  error: string | null;
  total: number;
  totalPages: number;
  selectedProduct: ProductDetails | null;
  detailsLoading: boolean;
  detailsError: string | null;
  saving: boolean;
  options: ProductOptions | null;
  optionsLoading: boolean;
  optionsError: string | null;
}

export const LOAD_PRODUCT = "ADMIN_PRODUCT/LOAD";
export const PRODUCT_LOADING = "ADMIN_PRODUCT/LOADING";
export const PRODUCT_ERROR = "ADMIN_PRODUCT/ERROR";
export const CLEAR_PRODUCT = "ADMIN_PRODUCT/CLEAR";

export const LOAD_PRODUCT_DETAILS = "ADMIN_PRODUCT/LOAD_DETAILS";
export const PRODUCT_DETAILS_LOADING = "ADMIN_PRODUCT/DETAILS_LOADING";
export const PRODUCT_DETAILS_ERROR = "ADMIN_PRODUCT/DETAILS_ERROR";
export const PRODUCT_SAVING = "ADMIN_PRODUCT/SAVING";
export const CLEAR_PRODUCT_DETAILS = "ADMIN_PRODUCT/CLEAR_DETAILS";

export const LOAD_PRODUCT_OPTIONS = "ADMIN_PRODUCT/LOAD_OPTIONS";
export const PRODUCT_OPTIONS_LOADING = "ADMIN_PRODUCT/OPTIONS_LOADING";
export const PRODUCT_OPTIONS_ERROR = "ADMIN_PRODUCT/OPTIONS_ERROR";

export const REMOVE_PRODUCT_IMAGE = "ADMIN_PRODUCT/REMOVE_IMAGE";
export const REMOVE_PRODUCT_VARIANT = "ADMIN_PRODUCT/REMOVE_VARIANT";

export interface RemoveProductImageAction extends UnknownAction {
  type: typeof REMOVE_PRODUCT_IMAGE;
  payload: number;
}

export interface RemoveProductVariantAction extends UnknownAction {
  type: typeof REMOVE_PRODUCT_VARIANT;
  payload: number;
}

export interface LoadProductOptionsAction extends UnknownAction {
  type: typeof LOAD_PRODUCT_OPTIONS;
  payload: ProductOptions;
}

export interface ProductOptionsLoadingAction extends UnknownAction {
  type: typeof PRODUCT_OPTIONS_LOADING;
  payload: boolean;
}

export interface ProductOptionsErrorAction extends UnknownAction {
  type: typeof PRODUCT_OPTIONS_ERROR;
  payload: string | null;
}

export interface LoadProductDetailsAction extends UnknownAction {
  type: typeof LOAD_PRODUCT_DETAILS;
  payload: ProductDetails;
}

export interface ProductDetailsLoadingAction extends UnknownAction {
  type: typeof PRODUCT_DETAILS_LOADING;
  payload: boolean;
}

export interface ProductDetailsErrorAction extends UnknownAction {
  type: typeof PRODUCT_DETAILS_ERROR;
  payload: string | null;
}

export interface ProductSavingAction extends UnknownAction {
  type: typeof PRODUCT_SAVING;
  payload: boolean;
}

export interface ClearProductDetailsAction extends UnknownAction {
  type: typeof CLEAR_PRODUCT_DETAILS;
}

export interface LoadProductsAction extends UnknownAction {
  type: typeof LOAD_PRODUCT;
  payload: {
    products: Product[];
    total: number;
    totalPages: number;
  };
}

export interface ProductLoadingAction extends UnknownAction {
  type: typeof PRODUCT_LOADING;
  payload: boolean;
}

export interface ProductErrorAction extends UnknownAction {
  type: typeof PRODUCT_ERROR;
  payload: string | null;
}

export interface ClearProductsAction extends UnknownAction {
  type: typeof CLEAR_PRODUCT;
}

export type ProductActions =
  | LoadProductsAction
  | ProductLoadingAction
  | ProductErrorAction
  | ClearProductsAction
  | LoadProductDetailsAction
  | ProductDetailsLoadingAction
  | ProductDetailsErrorAction
  | ProductSavingAction
  | ClearProductDetailsAction
  | LoadProductOptionsAction
  | ProductOptionsLoadingAction
  | ProductOptionsErrorAction
  | RemoveProductImageAction
  | RemoveProductVariantAction;
