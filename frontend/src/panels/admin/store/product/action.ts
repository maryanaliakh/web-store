import type { Product, ProductDetails, ProductOptions } from "./types.ts";
import {
  LOAD_PRODUCT,
  PRODUCT_LOADING,
  PRODUCT_ERROR,
  CLEAR_PRODUCT,
  LOAD_PRODUCT_DETAILS,
  PRODUCT_DETAILS_LOADING,
  PRODUCT_DETAILS_ERROR,
  PRODUCT_SAVING,
  CLEAR_PRODUCT_DETAILS,
  LOAD_PRODUCT_OPTIONS,
  PRODUCT_OPTIONS_LOADING,
  PRODUCT_OPTIONS_ERROR,
  REMOVE_PRODUCT_IMAGE,
  REMOVE_PRODUCT_VARIANT,
} from "./types.ts";

export function loadProductsAction(products: Product[], total: number, totalPages: number) {
  return {
    type: LOAD_PRODUCT,
    payload: {
      products,
      total,
      totalPages,
    },
  };
}

export function setProductsLoadingAction(loading: boolean) {
  return {
    type: PRODUCT_LOADING,
    payload: loading,
  };
}

export function setProductsErrorAction(error: string | null) {
  return {
    type: PRODUCT_ERROR,
    payload: error,
  };
}

export function clearProductsAction() {
  return {
    type: CLEAR_PRODUCT,
  };
}

export const loadProductDetailsAction = (product: ProductDetails) => ({
  type: LOAD_PRODUCT_DETAILS,
  payload: product,
});

export const setProductDetailsLoadingAction = (loading: boolean) => ({
  type: PRODUCT_DETAILS_LOADING,
  payload: loading,
});

export const setProductDetailsErrorAction = (error: string | null) => ({
  type: PRODUCT_DETAILS_ERROR,
  payload: error,
});

export const setProductSavingAction = (saving: boolean) => ({
  type: PRODUCT_SAVING,
  payload: saving,
});

export const clearProductDetailsAction = () => ({
  type: CLEAR_PRODUCT_DETAILS,
});

export const loadProductOptionsAction = (options: ProductOptions) => ({
  type: LOAD_PRODUCT_OPTIONS,
  payload: options,
});

export const setProductOptionsLoadingAction = (loading: boolean) => ({
  type: PRODUCT_OPTIONS_LOADING,
  payload: loading,
});

export const setProductOptionsErrorAction = (error: string | null) => ({
  type: PRODUCT_OPTIONS_ERROR,
  payload: error,
});

export const removeProductImageAction = (imageId: number) =>
  ({
    type: REMOVE_PRODUCT_IMAGE,
    payload: imageId,
  }) as const;

export const removeProductVariantAction = (variantId: number) =>
  ({
    type: REMOVE_PRODUCT_VARIANT,
    payload: variantId,
  }) as const;
