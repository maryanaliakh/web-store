import type { Dispatch } from "@reduxjs/toolkit";
import * as api from "../api/product.ts";
import type { ProductFilters, UpdateProductInput } from "../store/product/types.ts";
import * as action from "../store/product/action.ts";
import { BulkProductStatus } from "../api/product.ts";

export const getProductsThunk =
  (filters: ProductFilters = {}) =>
  async (dispatch: Dispatch) => {
    dispatch(action.setProductsLoadingAction(true));
    dispatch(action.setProductsErrorAction(null));

    try {
      const response = await api.getProducts(filters);

      dispatch(action.loadProductsAction(response.products, response.pagination.total, response.pagination.totalPages));

      return response;
    } catch (error) {
      dispatch(action.setProductsErrorAction(error instanceof Error ? error.message : "Failed to load products"));
    } finally {
      dispatch(action.setProductsLoadingAction(false));
    }
  };

export const getProductThunk = (id: number) => async (dispatch: Dispatch) => {
  dispatch(action.clearProductDetailsAction());
  dispatch(action.setProductDetailsLoadingAction(true));

  try {
    const product = await api.getProduct(id);

    dispatch(action.loadProductDetailsAction(product));

    return product;
  } catch (error) {
    dispatch(action.setProductDetailsErrorAction(error instanceof Error ? error.message : "Failed to load product"));

    throw error;
  } finally {
    dispatch(action.setProductDetailsLoadingAction(false));
  }
};

export const updateProductThunk = (id: number, data: UpdateProductInput) => async (dispatch: Dispatch) => {
  dispatch(action.setProductSavingAction(true));
  dispatch(action.setProductDetailsErrorAction(null));

  try {
    await api.updateProduct(id, data);

    const product = await api.getProduct(id);

    dispatch(action.loadProductDetailsAction(product));

    return product;
  } catch (error) {
    dispatch(action.setProductDetailsErrorAction(error instanceof Error ? error.message : "Failed to update product"));

    throw error;
  } finally {
    dispatch(action.setProductSavingAction(false));
  }
};

export const getProductOptionsThunk = () => async (dispatch: Dispatch) => {
  dispatch(action.setProductOptionsLoadingAction(true));
  dispatch(action.setProductOptionsErrorAction(null));

  try {
    const options = await api.getProductOptions();

    dispatch(action.loadProductOptionsAction(options));

    return options;
  } catch (error) {
    dispatch(
      action.setProductOptionsErrorAction(error instanceof Error ? error.message : "Failed to load product options")
    );

    throw error;
  } finally {
    dispatch(action.setProductOptionsLoadingAction(false));
  }
};

export const deleteProductImageThunk = (productId: number, imageId: number) => async (dispatch: Dispatch) => {
  await api.deleteProductImage(productId, imageId);
  dispatch(action.removeProductImageAction(imageId));
};

export const deleteProductVariantThunk = (productId: number, variantId: number) => async (dispatch: Dispatch) => {
  await api.deleteProductVariant(productId, variantId);
  dispatch(action.removeProductVariantAction(variantId));
};

export const createProductThunk = (data: UpdateProductInput) => async (dispatch: Dispatch) => {
  dispatch(action.setProductSavingAction(true));
  dispatch(action.setProductDetailsErrorAction(null));

  try {
    return await api.createProduct(data);
  } catch (error) {
    dispatch(action.setProductDetailsErrorAction(error instanceof Error ? error.message : "Failed to create product"));

    throw error;
  } finally {
    dispatch(action.setProductSavingAction(false));
  }
};

export const updateProductsStatusThunk = (ids: number[], status: BulkProductStatus) => {
  return async () => api.updateProductsStatus(ids, status);
};

export const deleteProductsThunk = (ids: number[]) => {
  return async () => api.deleteProducts(ids);
};
