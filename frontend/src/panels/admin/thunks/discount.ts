import type { AppDispatch } from "../store";
import * as api from "../api/discount";
import type { DiscountInput } from "../api/discount";
import * as actions from "../store/discount/action";

export const fetchDiscountsThunk = () => async (dispatch: AppDispatch) => {
  dispatch(actions.discountsLoadStart());
  try {
    const [items, products] = await Promise.all([api.getDiscounts(), api.getDiscountProducts()]);
    dispatch(actions.discountsLoadSuccess(items, products));
  } catch (error) {
    dispatch(actions.discountsError(error instanceof Error ? error.message : "Could not load discounts"));
    throw error;
  }
};

export const saveDiscountThunk = (id: number | null, input: DiscountInput) => async (dispatch: AppDispatch) => {
  dispatch(actions.discountsSaveStart());
  try {
    if (id === null) await api.createDiscount(input);
    else await api.updateDiscount(id, input);
    dispatch(actions.discountsSaveEnd());
    await dispatch(fetchDiscountsThunk());
  } catch (error) {
    dispatch(actions.discountsError(error instanceof Error ? error.message : "Could not save discount"));
    throw error;
  }
};

export const removeDiscountThunk = (id: number) => async (dispatch: AppDispatch) => {
  dispatch(actions.discountsSaveStart());
  try {
    await api.deleteDiscount(id);
    dispatch(actions.discountsSaveEnd());
    await dispatch(fetchDiscountsThunk());
  } catch (error) {
    dispatch(actions.discountsError(error instanceof Error ? error.message : "Could not delete discount"));
    throw error;
  }
};
