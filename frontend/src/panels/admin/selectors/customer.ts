import type { RootState } from "../store";

export const customersSelector = (state: RootState) => state.customer.items;
export const customersTotalSelector = (state: RootState) => state.customer.total;
export const customersPageSelector = (state: RootState) => state.customer.page;
export const customersTotalPagesSelector = (state: RootState) => state.customer.totalPages;
export const customersLoadingSelector = (state: RootState) => state.customer.loading;
export const customersErrorSelector = (state: RootState) => state.customer.error;
export const selectedCustomerSelector = (state: RootState) => state.customer.selectedCustomer;
export const customerDetailsLoadingSelector = (state: RootState) => state.customer.detailsLoading;
export const customerDetailsErrorSelector = (state: RootState) => state.customer.detailsError;
export const customerSavingSelector = (state: RootState) => state.customer.saving;
export const customerSavingErrorSelector = (state: RootState) => state.customer.savingError;
