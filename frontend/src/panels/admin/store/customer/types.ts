import type { UnknownAction } from "@reduxjs/toolkit";
import type { Customer, CustomerDetails } from "../../api/customer";

export interface CustomersState {
  items: Customer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  loading: boolean;
  saving: boolean;
  error: string | null;
  selectedCustomer: CustomerDetails | null;
  detailsLoading: boolean;
  detailsError: string | null;
  savingError: string | null;
}

export const initialCustomersState: CustomersState = {
  items: [],
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  loading: false,
  saving: false,
  error: null,
  selectedCustomer: null,
  detailsLoading: false,
  detailsError: null,
  savingError: null,
};

export const LOAD_CUSTOMERS = "ADMIN_CUSTOMER/LOAD";
export const SET_CUSTOMERS_LOADING = "ADMIN_CUSTOMER/LOADING";
export const SET_CUSTOMERS_ERROR = "ADMIN_CUSTOMER/ERROR";
export const LOAD_CUSTOMER_DETAILS = "ADMIN_CUSTOMER/LOAD_DETAILS";
export const CUSTOMER_DETAILS_LOADING = "ADMIN_CUSTOMER/DETAILS_LOADING";
export const CUSTOMER_DETAILS_ERROR = "ADMIN_CUSTOMER/DETAILS_ERROR";
export const CLEAR_CUSTOMER_DETAILS = "ADMIN_CUSTOMER/CLEAR_DETAILS";
export const SET_CUSTOMER_SAVING = "ADMIN_CUSTOMER/SAVING";
export const SET_CUSTOMER_SAVING_ERROR = "ADMIN_CUSTOMER/SAVING_ERROR";
export const UPDATE_CUSTOMER = "ADMIN_CUSTOMER/UPDATE";

export interface LoadCustomersPayload {
  data: Customer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LoadCustomersAction extends UnknownAction {
  type: typeof LOAD_CUSTOMERS;
  payload: LoadCustomersPayload;
}

export interface CustomersLoadingAction extends UnknownAction {
  type: typeof SET_CUSTOMERS_LOADING;
  payload: boolean;
}

export interface CustomersErrorAction extends UnknownAction {
  type: typeof SET_CUSTOMERS_ERROR;
  payload: string | null;
}

export interface LoadCustomerDetailsAction extends UnknownAction {
  type: typeof LOAD_CUSTOMER_DETAILS;
  payload: CustomerDetails;
}

export interface CustomerDetailsLoadingAction extends UnknownAction {
  type: typeof CUSTOMER_DETAILS_LOADING;
  payload: boolean;
}

export interface CustomerDetailsErrorAction extends UnknownAction {
  type: typeof CUSTOMER_DETAILS_ERROR;
  payload: string | null;
}

export interface ClearCustomerDetailsAction extends UnknownAction {
  type: typeof CLEAR_CUSTOMER_DETAILS;
}

export interface CustomerSavingAction extends UnknownAction {
  type: typeof SET_CUSTOMER_SAVING;
  payload: boolean;
}

export interface CustomerSavingErrorAction extends UnknownAction {
  type: typeof SET_CUSTOMER_SAVING_ERROR;
  payload: string | null;
}

export interface UpdateCustomerAction extends UnknownAction {
  type: typeof UPDATE_CUSTOMER;
  payload: CustomerDetails;
}

export type CustomerActions =
  | LoadCustomersAction
  | CustomersLoadingAction
  | CustomersErrorAction
  | LoadCustomerDetailsAction
  | CustomerDetailsLoadingAction
  | CustomerDetailsErrorAction
  | ClearCustomerDetailsAction
  | CustomerSavingAction
  | CustomerSavingErrorAction
  | UpdateCustomerAction;
