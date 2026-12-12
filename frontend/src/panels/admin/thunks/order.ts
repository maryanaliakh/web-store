import type { AppDispatch } from "../store";
import type { OrderFilters } from "../api/order.ts";
import * as api from "../api/order.ts";
import {
  setOrders,
  setSelectedOrder,
  setOrdersLoading,
  setOrderDetailsLoading,
  setOrderSaving,
  setOrdersError,
} from "../store/order/action.ts";
const msg = (e: unknown) => (e instanceof Error ? e.message : "Order request failed");
export const getOrdersThunk = (filters: OrderFilters) => async (dispatch: AppDispatch) => {
  dispatch(setOrdersLoading(true));
  dispatch(setOrdersError(null));
  try {
    const result = await api.fetchOrders(filters);
    dispatch(setOrders(result));
    return result;
  } catch (e) {
    dispatch(setOrdersError(msg(e)));
    throw e;
  } finally {
    dispatch(setOrdersLoading(false));
  }
};
export const getOrderThunk = (id: number) => async (dispatch: AppDispatch) => {
  dispatch(setSelectedOrder(null));
  dispatch(setOrderDetailsLoading(true));
  dispatch(setOrdersError(null));
  try {
    const result = await api.fetchOrder(id);
    dispatch(setSelectedOrder(result));
    return result;
  } catch (e) {
    dispatch(setOrdersError(msg(e)));
    throw e;
  } finally {
    dispatch(setOrderDetailsLoading(false));
  }
};
export const saveOrderThunk =
  <T>(operation: () => Promise<T>) =>
  async (dispatch: AppDispatch) => {
    dispatch(setOrderSaving(true));
    dispatch(setOrdersError(null));
    try {
      return await operation();
    } catch (e) {
      dispatch(setOrdersError(msg(e)));
      throw e;
    } finally {
      dispatch(setOrderSaving(false));
    }
  };
