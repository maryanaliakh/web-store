import type { CustomerDetails } from "../../api/customer";
import {
  LOAD_CUSTOMERS,
  SET_CUSTOMERS_LOADING,
  SET_CUSTOMERS_ERROR,
  LOAD_CUSTOMER_DETAILS,
  CUSTOMER_DETAILS_LOADING,
  CUSTOMER_DETAILS_ERROR,
  CLEAR_CUSTOMER_DETAILS,
  SET_CUSTOMER_SAVING,
  SET_CUSTOMER_SAVING_ERROR,
  UPDATE_CUSTOMER,
} from "./types.ts";
import type {
  LoadCustomersPayload,
  LoadCustomersAction,
  CustomersLoadingAction,
  CustomersErrorAction,
  LoadCustomerDetailsAction,
  CustomerDetailsLoadingAction,
  CustomerDetailsErrorAction,
  ClearCustomerDetailsAction,
  CustomerSavingAction,
  CustomerSavingErrorAction,
  UpdateCustomerAction,
} from "./types.ts";

export const loadCustomersAction = (payload: LoadCustomersPayload): LoadCustomersAction => ({
  type: LOAD_CUSTOMERS,
  payload,
});

export const setCustomersLoadingAction = (loading: boolean): CustomersLoadingAction => ({
  type: SET_CUSTOMERS_LOADING,
  payload: loading,
});

export const setCustomersErrorAction = (error: string | null): CustomersErrorAction => ({
  type: SET_CUSTOMERS_ERROR,
  payload: error,
});

export const loadCustomerDetailsAction = (customer: CustomerDetails): LoadCustomerDetailsAction => ({
  type: LOAD_CUSTOMER_DETAILS,
  payload: customer,
});

export const setCustomerDetailsLoadingAction = (loading: boolean): CustomerDetailsLoadingAction => ({
  type: CUSTOMER_DETAILS_LOADING,
  payload: loading,
});

export const setCustomerDetailsErrorAction = (error: string | null): CustomerDetailsErrorAction => ({
  type: CUSTOMER_DETAILS_ERROR,
  payload: error,
});

export const clearCustomerDetailsAction = (): ClearCustomerDetailsAction => ({
  type: CLEAR_CUSTOMER_DETAILS,
});

export const setCustomerSavingAction = (saving: boolean): CustomerSavingAction => ({
  type: SET_CUSTOMER_SAVING,
  payload: saving,
});

export const setCustomerSavingErrorAction = (error: string | null): CustomerSavingErrorAction => ({
  type: SET_CUSTOMER_SAVING_ERROR,
  payload: error,
});

export const updateCustomerAction = (customer: CustomerDetails): UpdateCustomerAction => ({
  type: UPDATE_CUSTOMER,
  payload: customer,
});
