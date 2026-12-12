import type { RootState } from "../store";
import { createSelector } from "reselect";
import { getSearchParam } from "../../../common/helpers.ts";

export const categoriesSelector = (state: RootState) => state.categories.items;

export const categoriesLoadingSelector = (state: RootState) => state.categories.loading;

export const categorySavingSelector = (state: RootState) => state.categories.saving;

export const categoriesErrorSelector = (state: RootState) => state.categories.error;

export const selectedCategorySelector = (state: RootState) => state.categories.selectedCategory;

export const categoryDetailsLoadingSelector = (state: RootState) => state.categories.detailsLoading;

export const categoryDetailsErrorSelector = (state: RootState) => state.categories.detailsError;

export const categoryUrlSearchSelector = (state: RootState) => state.router.location.search;

export const categoryFilterSelector = createSelector([categoryUrlSearchSelector], (search) => ({
  search: getSearchParam(search, "q") ?? "",
  status: getSearchParam(search, "status") ?? "all",
  products: getSearchParam(search, "products") ?? "all",
  subcategories: getSearchParam(search, "subcategories") ?? "all",
  sort: getSearchParam(search, "sort") ?? "default",
}));
