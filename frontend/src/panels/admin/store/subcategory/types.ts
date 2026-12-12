import type { UnknownAction } from "@reduxjs/toolkit";
import type { Subcategory } from "../../api/subcategory.ts";

export interface SubcategoriesState {
  items: Subcategory[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  selected: Subcategory | null;
  detailsLoading: boolean;
  detailsError: string | null;
}

export const LOAD_SUBCATEGORIES = "admin/subcategories/load";
export const SET_SUBCATEGORIES_LOADING = "admin/subcategories/loading";
export const SET_SUBCATEGORY_SAVING = "admin/subcategories/saving";
export const SET_SUBCATEGORIES_ERROR = "admin/subcategories/error";
export const LOAD_SUBCATEGORY_DETAILS = "admin/subcategories/details";
export const SET_SUBCATEGORY_DETAILS_LOADING = "admin/subcategories/detailsLoading";
export const SET_SUBCATEGORY_DETAILS_ERROR = "admin/subcategories/detailsError";
export const CLEAR_SUBCATEGORY_DETAILS = "admin/subcategories/clearDetails";

export interface LoadSubcategoriesAction extends UnknownAction {
  type: typeof LOAD_SUBCATEGORIES;
  payload: Subcategory[];
}

export interface SetSubcategoriesLoadingAction extends UnknownAction {
  type: typeof SET_SUBCATEGORIES_LOADING;
  payload: boolean;
}

export interface SetSubcategorySavingAction extends UnknownAction {
  type: typeof SET_SUBCATEGORY_SAVING;
  payload: boolean;
}

export interface SetSubcategoriesErrorAction extends UnknownAction {
  type: typeof SET_SUBCATEGORIES_ERROR;
  payload: string | null;
}

export interface LoadSubcategoryDetailsAction extends UnknownAction {
  type: typeof LOAD_SUBCATEGORY_DETAILS;
  payload: Subcategory;
}

export interface SetSubcategoryDetailsLoadingAction extends UnknownAction {
  type: typeof SET_SUBCATEGORY_DETAILS_LOADING;
  payload: boolean;
}

export interface SetSubcategoryDetailsErrorAction extends UnknownAction {
  type: typeof SET_SUBCATEGORY_DETAILS_ERROR;
  payload: string | null;
}

export interface ClearSubcategoryDetailsAction extends UnknownAction {
  type: typeof CLEAR_SUBCATEGORY_DETAILS;
}

export type SubcategoryActions =
  | LoadSubcategoriesAction
  | SetSubcategoriesLoadingAction
  | SetSubcategorySavingAction
  | SetSubcategoriesErrorAction
  | LoadSubcategoryDetailsAction
  | SetSubcategoryDetailsLoadingAction
  | SetSubcategoryDetailsErrorAction
  | ClearSubcategoryDetailsAction;
