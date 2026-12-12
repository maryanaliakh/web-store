import type { AppDispatch } from "../store";
import type { CollectionInput } from "../api/collection.ts";
import * as api from "../api/collection.ts";
import {
  setCollectionProducts,
  setCollectionProductsLoading,
  setCollectionProductsError,
  setCollections,
  setSelectedCollection,
  setCollectionsLoading,
  setCollectionSaving,
  setCollectionsError,
} from "../store/collection/action.ts";

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : "Collection operation failed");

export const getCollectionsThunk = () => async (dispatch: AppDispatch) => {
  dispatch(setCollectionsLoading(true));
  dispatch(setCollectionsError(null));
  try {
    const data = await api.getCollections();
    dispatch(setCollections(data));
    return data;
  } catch (error) {
    dispatch(setCollectionsError(errorMessage(error)));
    throw error;
  } finally {
    dispatch(setCollectionsLoading(false));
  }
};

export const getCollectionThunk = (id: number) => async (dispatch: AppDispatch) => {
  dispatch(setSelectedCollection(null));
  dispatch(setCollectionsLoading(true));
  dispatch(setCollectionsError(null));
  try {
    const data = await api.getCollection(id);
    dispatch(setSelectedCollection(data));
    return data;
  } catch (error) {
    dispatch(setCollectionsError(errorMessage(error)));
    throw error;
  } finally {
    dispatch(setCollectionsLoading(false));
  }
};

const save = async <T>(dispatch: AppDispatch, operation: () => Promise<T>): Promise<T> => {
  dispatch(setCollectionSaving(true));
  dispatch(setCollectionsError(null));
  try {
    return await operation();
  } catch (error) {
    dispatch(setCollectionsError(errorMessage(error)));
    throw error;
  } finally {
    dispatch(setCollectionSaving(false));
  }
};

export const createCollectionThunk = (data: CollectionInput) => (dispatch: AppDispatch) =>
  save(dispatch, () => api.createCollection(data));

export const updateCollectionThunk = (id: number, data: Partial<CollectionInput>) => (dispatch: AppDispatch) =>
  save(dispatch, () => api.updateCollection(id, data));

export const updateCollectionVisibilityThunk = (id: number, active: boolean) => (dispatch: AppDispatch) =>
  save(dispatch, () => api.updateCollectionVisibility(id, active));

export const reorderCollectionsThunk = (ids: number[]) => (dispatch: AppDispatch) =>
  save(dispatch, () => api.reorderCollections(ids));

export const deleteCollectionThunk = (id: number) => (dispatch: AppDispatch) =>
  save(dispatch, () => api.deleteCollection(id));

export const uploadCollectionImageThunk = (file: File) => (dispatch: AppDispatch) =>
  save(dispatch, () => api.uploadCollectionImage(file));

export const getCollectionProductsThunk = () => async (dispatch: AppDispatch) => {
  dispatch(setCollectionProductsLoading(true));
  dispatch(setCollectionProductsError(null));
  try {
    const products = await api.getCollectionProducts();
    dispatch(setCollectionProducts(products));
    return products;
  } catch (error) {
    dispatch(setCollectionProductsError(errorMessage(error)));
    throw error;
  } finally {
    dispatch(setCollectionProductsLoading(false));
  }
};
