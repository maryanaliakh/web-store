import type { Dispatch } from "@reduxjs/toolkit";
import * as api from "../api/category.ts";
import * as action from "../store/category/action.ts";
import type { CreateCategoryInput, UpdateCategoryInput } from "../api/category.ts";

const getErrorMessage = (error: unknown) => (error instanceof Error ? error.message : "Category operation failed");

export const getCategoriesThunk = () => async (dispatch: Dispatch) => {
  dispatch(action.setCategoriesLoadingAction(true));
  dispatch(action.setCategoriesErrorAction(null));

  try {
    const categories = await api.getCategories();
    dispatch(action.loadCategoriesAction(categories));
    return categories;
  } catch (error) {
    dispatch(action.setCategoriesErrorAction(getErrorMessage(error)));
    throw error;
  } finally {
    dispatch(action.setCategoriesLoadingAction(false));
  }
};

export const createCategoryThunk = (data: CreateCategoryInput) => async (dispatch: Dispatch) => {
  dispatch(action.setCategorySavingAction(true));
  dispatch(action.setCategoriesErrorAction(null));

  try {
    return await api.createCategory(data);
  } catch (error) {
    dispatch(action.setCategoriesErrorAction(getErrorMessage(error)));
    throw error;
  } finally {
    dispatch(action.setCategorySavingAction(false));
  }
};

export const updateCategoryThunk = (id: number, data: UpdateCategoryInput) => async (dispatch: Dispatch) => {
  dispatch(action.setCategorySavingAction(true));
  dispatch(action.setCategoriesErrorAction(null));

  try {
    return await api.updateCategory(id, data);
  } catch (error) {
    dispatch(action.setCategoriesErrorAction(getErrorMessage(error)));
    throw error;
  } finally {
    dispatch(action.setCategorySavingAction(false));
  }
};

export const updateCategoryVisibilityThunk = (id: number, isActive: boolean) => async (dispatch: Dispatch) => {
  dispatch(action.setCategorySavingAction(true));
  dispatch(action.setCategoriesErrorAction(null));

  try {
    return await api.updateCategoryVisibility(id, isActive);
  } catch (error) {
    dispatch(action.setCategoriesErrorAction(getErrorMessage(error)));
    throw error;
  } finally {
    dispatch(action.setCategorySavingAction(false));
  }
};

export const reorderCategoriesThunk = (ids: number[]) => async (dispatch: Dispatch) => {
  dispatch(action.setCategorySavingAction(true));
  dispatch(action.setCategoriesErrorAction(null));

  try {
    return await api.reorderCategories(ids);
  } catch (error) {
    dispatch(action.setCategoriesErrorAction(getErrorMessage(error)));
    throw error;
  } finally {
    dispatch(action.setCategorySavingAction(false));
  }
};

export const uploadCategoryImageThunk = (file: File) => async (dispatch: Dispatch) => {
  dispatch(action.setCategorySavingAction(true));
  dispatch(action.setCategoriesErrorAction(null));

  try {
    return await api.uploadCategoryImage(file);
  } catch (error) {
    dispatch(action.setCategoriesErrorAction(getErrorMessage(error)));
    throw error;
  } finally {
    dispatch(action.setCategorySavingAction(false));
  }
};

export const getCategoryThunk = (id: number) => async (dispatch: Dispatch) => {
  dispatch(action.clearCategoryDetailsAction());
  dispatch(action.setCategoryDetailsLoadingAction(true));

  try {
    const category = await api.getCategory(id);

    dispatch(action.loadCategoryDetailsAction(category));

    return category;
  } catch (error) {
    dispatch(action.setCategoryDetailsErrorAction(getErrorMessage(error)));

    throw error;
  } finally {
    dispatch(action.setCategoryDetailsLoadingAction(false));
  }
};

export const deleteCategoryThunk = (id: number) => async (dispatch: Dispatch) => {
  dispatch(action.setCategorySavingAction(true));
  dispatch(action.setCategoriesErrorAction(null));

  try {
    return await api.deleteCategory(id);
  } catch (error) {
    dispatch(action.setCategoriesErrorAction(getErrorMessage(error)));

    throw error;
  } finally {
    dispatch(action.setCategorySavingAction(false));
  }
};
