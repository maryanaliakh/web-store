import type { RootState } from "../store";
import { createSelector } from "reselect";
import { getSearchParam } from "../../../common/helpers.ts";
import type { ProductFilters } from "../store/product/types.ts";

export const productsSelector = (state: RootState) => state.products.data;

export const productsLoadingSelector = (state: RootState) => state.products.loading;

export const productsErrorSelector = (state: RootState) => state.products.error;

export const productsTotalSelector = (state: RootState) => state.products.total;

export const productsTotalPagesSelector = (state: RootState) => state.products.totalPages;

export const selectedProductSelector = (state: RootState) => state.products.selectedProduct;

export const productDetailsLoadingSelector = (state: RootState) => state.products.detailsLoading;

export const productDetailsErrorSelector = (state: RootState) => state.products.detailsError;

export const productOptionsSelector = (state: RootState) => state.products.options;

export const productOptionsLoadingSelector = (state: RootState) => state.products.optionsLoading;

export const productOptionsErrorSelector = (state: RootState) => state.products.optionsError;

export const productSavingSelector = (state: RootState) => state.products.saving;

export const searchSelector = (state: RootState) => state.router.location.search;

export const qParamSelector = createSelector(searchSelector, (search) => getSearchParam(search, "q"));

export const categoryParamSelector = createSelector(searchSelector, (search) => {
  const value = Number(getSearchParam(search, "categoryId"));
  return Number.isSafeInteger(value) && value > 0 ? value : undefined;
});

export const stockParamSelector = createSelector(searchSelector, (search) => {
  const value = getSearchParam(search, "stock");

  if (value === "available" || value === "low" || value === "out") {
    return value;
  }

  return "all";
});

export const sortParamSelector = createSelector(searchSelector, (search) => {
  const value = getSearchParam(search, "sort");

  if (value === "price-asc" || value === "price-desc" || value === "name-asc" || value === "name-desc") {
    return value;
  }

  return "default";
});

export const pageParamSelector = createSelector(searchSelector, (search) => {
  const value = Number(getSearchParam(search, "page"));

  return Number.isSafeInteger(value) && value > 0 ? value : 1;
});

export const statusParamSelector = createSelector(searchSelector, (search) => {
  const value = getSearchParam(search, "status");

  if (value === "draft" || value === "published" || value === "archived") {
    return value;
  }

  return "all";
});

export const productFilterSelector = createSelector(
  [
    qParamSelector,
    categoryParamSelector,
    stockParamSelector,
    statusParamSelector,
    sortParamSelector,
    pageParamSelector,
  ],
  (search, categoryId, stock, status, sort, page): ProductFilters => ({
    search,
    categoryId,
    stock,
    status,
    sort,
    page,
    limit: 10,
  })
);
