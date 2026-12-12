import type { UnknownAction } from "@reduxjs/toolkit";
import type { Category } from "../../api/category.ts";

export interface CategoriesState {
  items: Category[];
  loading: boolean;
  saving: boolean;
  error: string | null;

  selectedCategory: Category | null;
  detailsLoading: boolean;
  detailsError: string | null;
}

export const initialCategoriesState: CategoriesState = {
  items: [],
  loading: false,
  saving: false,
  error: null,

  selectedCategory: null,
  detailsLoading: false,
  detailsError: null,
};

export const LOAD_CATEGORIES = "ADMIN_CATEGORY/LOAD";
export const SET_CATEGORIES_LOADING = "ADMIN_CATEGORY/LOADING";
export const SET_CATEGORY_SAVING = "ADMIN_CATEGORY/SAVING";
export const SET_CATEGORIES_ERROR = "ADMIN_CATEGORY/ERROR";

export const LOAD_CATEGORY_DETAILS = "ADMIN_CATEGORY/LOAD_DETAILS";
export const CATEGORY_DETAILS_LOADING = "ADMIN_CATEGORY/DETAILS_LOADING";
export const CATEGORY_DETAILS_ERROR = "ADMIN_CATEGORY/DETAILS_ERROR";
export const CLEAR_CATEGORY_DETAILS = "ADMIN_CATEGORY/CLEAR_DETAILS";

export interface LoadCategoriesAction extends UnknownAction {
  type: typeof LOAD_CATEGORIES;
  payload: Category[];
}

export interface CategoriesLoadingAction extends UnknownAction {
  type: typeof SET_CATEGORIES_LOADING;
  payload: boolean;
}

export interface CategorySavingAction extends UnknownAction {
  type: typeof SET_CATEGORY_SAVING;
  payload: boolean;
}

export interface CategoriesErrorAction extends UnknownAction {
  type: typeof SET_CATEGORIES_ERROR;
  payload: string | null;
}

export interface LoadCategoryDetailsAction extends UnknownAction {
  type: typeof LOAD_CATEGORY_DETAILS;
  payload: Category;
}

export interface CategoryDetailsLoadingAction extends UnknownAction {
  type: typeof CATEGORY_DETAILS_LOADING;
  payload: boolean;
}

export interface CategoryDetailsErrorAction extends UnknownAction {
  type: typeof CATEGORY_DETAILS_ERROR;
  payload: string | null;
}

export interface ClearCategoryDetailsAction extends UnknownAction {
  type: typeof CLEAR_CATEGORY_DETAILS;
}

export type CategoryActions =
  | LoadCategoriesAction
  | CategoriesLoadingAction
  | CategorySavingAction
  | CategoriesErrorAction
  | LoadCategoryDetailsAction
  | CategoryDetailsLoadingAction
  | CategoryDetailsErrorAction
  | ClearCategoryDetailsAction;
