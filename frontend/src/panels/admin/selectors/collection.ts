import { createSelector } from "reselect";
import type { RootState } from "../store";
import { getSearchParam } from "../../../common/helpers.ts";

export const collectionsSelector = (state: RootState) => state.collections.items;

export const selectedCollectionSelector = (state: RootState) => state.collections.selected;

export const collectionsLoadingSelector = (state: RootState) => state.collections.loading;

export const collectionSavingSelector = (state: RootState) => state.collections.saving;

export const collectionsErrorSelector = (state: RootState) => state.collections.error;

const searchSelector = (state: RootState) => state.router.location.search ?? "";

export const collectionFilterSelector = createSelector([searchSelector], (search) => ({
  search: getSearchParam(search, "q") ?? "",
  status: getSearchParam(search, "status") ?? "all",
  products: getSearchParam(search, "products") ?? "all",
  images: getSearchParam(search, "images") ?? "all",
  sort: getSearchParam(search, "sort") ?? "default",
}));

export const collectionProductsSelector = (state: RootState) => state.collections.products;
export const collectionProductsLoadingSelector = (state: RootState) => state.collections.productsLoading;
export const collectionProductsErrorSelector = (state: RootState) => state.collections.productsError;
