import { createSelector } from "reselect";
import type { RootState } from "../store";
import { getSearchParam } from "../../../common/helpers.ts";
export const ordersSelector = (state: RootState) => state.orders.data;
export const ordersTotalSelector = (state: RootState) => state.orders.total;
export const ordersTotalPagesSelector = (state: RootState) => state.orders.totalPages;
export const ordersLoadingSelector = (state: RootState) => state.orders.loading;
export const selectedOrderSelector = (state: RootState) => state.orders.selected;
export const orderDetailsLoadingSelector = (state: RootState) => state.orders.detailsLoading;
export const orderSavingSelector = (state: RootState) => state.orders.saving;
export const ordersErrorSelector = (state: RootState) => state.orders.error;
const urlSelector = (state: RootState) => state.router.location.search ?? "";
export const orderFilterSelector = createSelector([urlSelector], (search) => {
  const page = Number(getSearchParam(search, "page") ?? 1);
  return {
    q: getSearchParam(search, "q") ?? "",
    status: getSearchParam(search, "status") ?? "all",
    payment: getSearchParam(search, "payment") ?? "all",
    from: getSearchParam(search, "from") ?? "",
    to: getSearchParam(search, "to") ?? "",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    limit: 20,
  };
});
