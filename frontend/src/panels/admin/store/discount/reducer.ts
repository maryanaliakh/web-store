import type { DiscountAction } from "./action";
import {
  initialDiscountState,
  DISCOUNTS_LOAD_START,
  DISCOUNTS_LOAD_SUCCESS,
  DISCOUNTS_SAVE_START,
  DISCOUNTS_SAVE_END,
  DISCOUNTS_ERROR,
} from "./types";
import type { DiscountState } from "./types";

export function discountReducer(state: DiscountState = initialDiscountState, action: DiscountAction): DiscountState {
  switch (action.type) {
    case DISCOUNTS_LOAD_START:
      return { ...state, loading: true, error: null };
    case DISCOUNTS_LOAD_SUCCESS:
      return { ...state, loading: false, items: action.payload.items, products: action.payload.products };
    case DISCOUNTS_SAVE_START:
      return { ...state, saving: true, error: null };
    case DISCOUNTS_SAVE_END:
      return { ...state, saving: false };
    case DISCOUNTS_ERROR:
      return { ...state, loading: false, saving: false, error: action.payload };
    default:
      return state;
  }
}
