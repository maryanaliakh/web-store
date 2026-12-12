import type { AppDispatch } from "../store";
import * as api from "../api/fulfillment";
import * as actions from "../store/fulfillment/action";

let sequence = 0;
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export const fetchPaymentsThunk = (page: number) => async (dispatch: AppDispatch) => {
  const key = String(page);
  const requestId = ++sequence;
  dispatch(actions.paymentsActions.start(key, requestId));
  try {
    const data = await api.getPayments(page);
    dispatch(actions.paymentsActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.paymentsActions.failure(key, requestId, message(error)));
  }
};

export const fetchReturnsThunk = (page: number) => async (dispatch: AppDispatch) => {
  const key = String(page);
  const requestId = ++sequence;
  dispatch(actions.returnsActions.start(key, requestId));
  try {
    const data = await api.getReturns(page);
    dispatch(actions.returnsActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.returnsActions.failure(key, requestId, message(error)));
  }
};

export const fetchReturnThunk = (id: string) => async (dispatch: AppDispatch) => {
  const key = id;
  const requestId = ++sequence;
  dispatch(actions.selectedReturnActions.start(key, requestId));
  try {
    const data = await api.getReturn(id);
    dispatch(actions.selectedReturnActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.selectedReturnActions.failure(key, requestId, message(error)));
  }
};

export const updateReturnThunk =
  (...args: Parameters<typeof api.updateReturn>) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.saveActions.start());
    try {
      const result = await api.updateReturn(...args);
      dispatch(actions.saveActions.end());
      return result;
    } catch (error) {
      dispatch(actions.saveActions.end(message(error)));
      throw error;
    }
  };
