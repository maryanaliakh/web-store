import type { Discount, DiscountProduct } from "../../api/discount";

export interface DiscountState {
  items: Discount[];
  products: DiscountProduct[];
  loading: boolean;
  saving: boolean;
  error: string | null;
}

export const initialDiscountState: DiscountState = {
  items: [],
  products: [],
  loading: false,
  saving: false,
  error: null,
};

export const DISCOUNTS_LOAD_START = "discounts/LOAD_START";
export const DISCOUNTS_LOAD_SUCCESS = "discounts/LOAD_SUCCESS";
export const DISCOUNTS_SAVE_START = "discounts/SAVE_START";
export const DISCOUNTS_SAVE_END = "discounts/SAVE_END";
export const DISCOUNTS_ERROR = "discounts/ERROR";
