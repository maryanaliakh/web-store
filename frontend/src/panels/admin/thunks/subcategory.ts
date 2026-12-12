import type { Dispatch } from "@reduxjs/toolkit";
import * as api from "../api/subcategory.ts";
import * as action from "../store/subcategory/action.ts";
import type { CreateSubcategoryInput, UpdateSubcategoryInput } from "../api/subcategory.ts";

const message = (error: unknown) => (error instanceof Error ? error.message : "Subcategory operation failed");

export const getSubcategoriesThunk = () => async (dispatch: Dispatch) => {
  dispatch(action.setSubcategoriesLoadingAction(true));
  dispatch(action.setSubcategoriesErrorAction(null));

  try {
    const data = await api.getSubcategories();
    dispatch(action.loadSubcategoriesAction(data));
    return data;
  } catch (error) {
    dispatch(action.setSubcategoriesErrorAction(message(error)));
    throw error;
  } finally {
    dispatch(action.setSubcategoriesLoadingAction(false));
  }
};

export const getSubcategoryThunk = (id: number) => async (dispatch: Dispatch) => {
  dispatch(action.clearSubcategoryDetailsAction());
  dispatch(action.setSubcategoryDetailsLoadingAction(true));

  try {
    const data = await api.getSubcategory(id);
    dispatch(action.loadSubcategoryDetailsAction(data));
    return data;
  } catch (error) {
    dispatch(action.setSubcategoryDetailsErrorAction(message(error)));
    throw error;
  } finally {
    dispatch(action.setSubcategoryDetailsLoadingAction(false));
  }
};

const save = async <T>(dispatch: Dispatch, operation: () => Promise<T>): Promise<T> => {
  dispatch(action.setSubcategorySavingAction(true));
  dispatch(action.setSubcategoriesErrorAction(null));

  try {
    return await operation();
  } catch (error) {
    dispatch(action.setSubcategoriesErrorAction(message(error)));
    throw error;
  } finally {
    dispatch(action.setSubcategorySavingAction(false));
  }
};

export const createSubcategoryThunk = (data: CreateSubcategoryInput) => (dispatch: Dispatch) =>
  save(dispatch, () => api.createSubcategory(data));

export const updateSubcategoryThunk = (id: number, data: UpdateSubcategoryInput) => (dispatch: Dispatch) =>
  save(dispatch, () => api.updateSubcategory(id, data));

export const updateSubcategoryVisibilityThunk = (id: number, active: boolean) => (dispatch: Dispatch) =>
  save(dispatch, () => api.updateSubcategoryVisibility(id, active));

export const reorderSubcategoriesThunk = (ids: number[]) => (dispatch: Dispatch) =>
  save(dispatch, () => api.reorderSubcategories(ids));

export const deleteSubcategoryThunk = (id: number) => (dispatch: Dispatch) =>
  save(dispatch, () => api.deleteSubcategory(id));
