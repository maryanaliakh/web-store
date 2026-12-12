import type { AppDispatch } from "../store";
import * as api from "../api/customer";
import type { CustomerFilters } from "../api/customer";
import {
  loadCustomersAction,
  setCustomersLoadingAction,
  setCustomersErrorAction,
  loadCustomerDetailsAction,
  setCustomerDetailsLoadingAction,
  setCustomerDetailsErrorAction,
  setCustomerSavingAction,
  setCustomerSavingErrorAction,
  updateCustomerAction,
} from "../store/customer/action";

function getError(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}

export const getCustomersThunk = (filters: CustomerFilters) => async (dispatch: AppDispatch) => {
  dispatch(setCustomersLoadingAction(true));
  dispatch(setCustomersErrorAction(null));

  try {
    const result = await api.getCustomers(filters);
    dispatch(loadCustomersAction(result));
    return result;
  } catch (error) {
    dispatch(setCustomersErrorAction(getError(error)));
    throw error;
  } finally {
    dispatch(setCustomersLoadingAction(false));
  }
};

export const getCustomerThunk = (id: number) => async (dispatch: AppDispatch) => {
  dispatch(setCustomerDetailsLoadingAction(true));
  dispatch(setCustomerDetailsErrorAction(null));

  try {
    const customer = await api.getCustomer(id);
    dispatch(loadCustomerDetailsAction(customer));
    return customer;
  } catch (error) {
    dispatch(setCustomerDetailsErrorAction(getError(error)));
    throw error;
  } finally {
    dispatch(setCustomerDetailsLoadingAction(false));
  }
};

export const setCustomerBlockedThunk =
  (id: number, blocked: boolean, reason?: string) => async (dispatch: AppDispatch) => {
    dispatch(setCustomerSavingAction(true));
    dispatch(setCustomerSavingErrorAction(null));

    try {
      const customer = await api.setCustomerBlocked(id, blocked, reason);
      dispatch(updateCustomerAction(customer));
      return customer;
    } catch (error) {
      dispatch(setCustomerSavingErrorAction(getError(error)));
      throw error;
    } finally {
      dispatch(setCustomerSavingAction(false));
    }
  };
