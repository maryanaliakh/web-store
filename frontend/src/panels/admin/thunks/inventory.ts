import type { AppDispatch } from "../store";
import * as api from "../api/inventory";
import type { InventoryFilters, StockHistoryQuery } from "../api/inventory";
import * as actions from "../store/inventory/action";

let sequence = 0;
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export const fetchInventoryThunk = (filters: InventoryFilters) => async (dispatch: AppDispatch) => {
  const key = api.inventoryQuery(filters);
  const requestId = ++sequence;
  dispatch(actions.listActions.start(key, requestId));
  try {
    const data = await api.getInventory(filters);
    dispatch(actions.listActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.listActions.failure(key, requestId, message(error)));
  }
};

export const fetchVariantThunk = (id: string) => async (dispatch: AppDispatch) => {
  const key = id;
  const requestId = ++sequence;
  dispatch(actions.variantActions.start(key, requestId));
  try {
    const data = await api.getVariant(id);
    dispatch(actions.variantActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.variantActions.failure(key, requestId, message(error)));
  }
};

export const fetchStockHistoryThunk = (query: StockHistoryQuery) => async (dispatch: AppDispatch) => {
  const key = api.stockHistoryKey(query);
  const requestId = ++sequence;
  dispatch(actions.historyActions.start(key, requestId));
  try {
    const data = await api.getStockHistory(query);
    dispatch(actions.historyActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.historyActions.failure(key, requestId, message(error)));
  }
};

export const updateStockThunk =
  (...args: Parameters<typeof api.updateStock>) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.saveActions.start());
    try {
      const result = await api.updateStock(...args);
      dispatch(actions.saveActions.end());
      return result;
    } catch (error) {
      dispatch(actions.saveActions.end(message(error)));
      throw error;
    }
  };
