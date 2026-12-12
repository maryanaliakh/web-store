import type { RootState } from "../store";
import { createSelector } from "reselect";
import { getSearchParam } from "../../../common/helpers.ts";

export const subcategoriesSelector = (state: RootState) => state.subcategories.items;

export const subcategoriesLoadingSelector = (state: RootState) => state.subcategories.loading;

export const subcategorySavingSelector = (state: RootState) => state.subcategories.saving;

export const subcategoriesErrorSelector = (state: RootState) => state.subcategories.error;

export const selectedSubcategorySelector = (state: RootState) => state.subcategories.selected;

export const subcategoryDetailsLoadingSelector = (state: RootState) => state.subcategories.detailsLoading;

export const subcategoryDetailsErrorSelector = (state: RootState) => state.subcategories.detailsError;

export const subcategoryUrlSearchSelector = (state: RootState) => state.router.location.search;

export const subcategoryFilterSelector = createSelector([subcategoryUrlSearchSelector], (search) => ({
  search: getSearchParam(search, "q") ?? "",
  status: getSearchParam(search, "status") ?? "all",
  category: getSearchParam(search, "category") ?? "all",
  products: getSearchParam(search, "products") ?? "all",
  sort: getSearchParam(search, "sort") ?? "default",
}));
