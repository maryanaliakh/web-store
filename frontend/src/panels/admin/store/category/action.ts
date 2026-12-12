import type { Category } from "../../api/category.ts";
import {
  LOAD_CATEGORIES,
  SET_CATEGORIES_LOADING,
  SET_CATEGORY_SAVING,
  SET_CATEGORIES_ERROR,
  LOAD_CATEGORY_DETAILS,
  CATEGORY_DETAILS_LOADING,
  CATEGORY_DETAILS_ERROR,
  CLEAR_CATEGORY_DETAILS,
} from "./types.ts";

import type {
  LoadCategoriesAction,
  CategoriesLoadingAction,
  CategorySavingAction,
  CategoriesErrorAction,
  LoadCategoryDetailsAction,
  CategoryDetailsLoadingAction,
  CategoryDetailsErrorAction,
  ClearCategoryDetailsAction,
} from "./types.ts";

export const loadCategoriesAction = (categories: Category[]): LoadCategoriesAction => ({
  type: LOAD_CATEGORIES,
  payload: categories,
});

export const setCategoriesLoadingAction = (loading: boolean): CategoriesLoadingAction => ({
  type: SET_CATEGORIES_LOADING,
  payload: loading,
});

export const setCategorySavingAction = (saving: boolean): CategorySavingAction => ({
  type: SET_CATEGORY_SAVING,
  payload: saving,
});

export const setCategoriesErrorAction = (error: string | null): CategoriesErrorAction => ({
  type: SET_CATEGORIES_ERROR,
  payload: error,
});

export const loadCategoryDetailsAction = (category: Category): LoadCategoryDetailsAction => ({
  type: LOAD_CATEGORY_DETAILS,
  payload: category,
});

export const setCategoryDetailsLoadingAction = (loading: boolean): CategoryDetailsLoadingAction => ({
  type: CATEGORY_DETAILS_LOADING,
  payload: loading,
});

export const setCategoryDetailsErrorAction = (error: string | null): CategoryDetailsErrorAction => ({
  type: CATEGORY_DETAILS_ERROR,
  payload: error,
});

export const clearCategoryDetailsAction = (): ClearCategoryDetailsAction => ({
  type: CLEAR_CATEGORY_DETAILS,
});
