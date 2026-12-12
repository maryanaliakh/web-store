import type { Subcategory } from "../../api/subcategory.ts";
import * as t from "./types.ts";

export const loadSubcategoriesAction = (payload: Subcategory[]): t.LoadSubcategoriesAction => ({
  type: t.LOAD_SUBCATEGORIES,
  payload,
});

export const setSubcategoriesLoadingAction = (payload: boolean): t.SetSubcategoriesLoadingAction => ({
  type: t.SET_SUBCATEGORIES_LOADING,
  payload,
});

export const setSubcategorySavingAction = (payload: boolean): t.SetSubcategorySavingAction => ({
  type: t.SET_SUBCATEGORY_SAVING,
  payload,
});

export const setSubcategoriesErrorAction = (payload: string | null): t.SetSubcategoriesErrorAction => ({
  type: t.SET_SUBCATEGORIES_ERROR,
  payload,
});

export const loadSubcategoryDetailsAction = (payload: Subcategory): t.LoadSubcategoryDetailsAction => ({
  type: t.LOAD_SUBCATEGORY_DETAILS,
  payload,
});

export const setSubcategoryDetailsLoadingAction = (payload: boolean): t.SetSubcategoryDetailsLoadingAction => ({
  type: t.SET_SUBCATEGORY_DETAILS_LOADING,
  payload,
});

export const setSubcategoryDetailsErrorAction = (payload: string | null): t.SetSubcategoryDetailsErrorAction => ({
  type: t.SET_SUBCATEGORY_DETAILS_ERROR,
  payload,
});

export const clearSubcategoryDetailsAction = (): t.ClearSubcategoryDetailsAction => ({
  type: t.CLEAR_SUBCATEGORY_DETAILS,
});
