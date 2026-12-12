import type { Discount, DiscountProduct } from "../../api/discount";
import {
  DISCOUNTS_LOAD_START,
  DISCOUNTS_LOAD_SUCCESS,
  DISCOUNTS_SAVE_START,
  DISCOUNTS_SAVE_END,
  DISCOUNTS_ERROR,
} from "./types";

export const discountsLoadStart = () => ({ type: DISCOUNTS_LOAD_START }) as const;
export const discountsLoadSuccess = (items: Discount[], products: DiscountProduct[]) =>
  ({ type: DISCOUNTS_LOAD_SUCCESS, payload: { items, products } }) as const;
export const discountsSaveStart = () => ({ type: DISCOUNTS_SAVE_START }) as const;
export const discountsSaveEnd = () => ({ type: DISCOUNTS_SAVE_END }) as const;
export const discountsError = (error: string) => ({ type: DISCOUNTS_ERROR, payload: error }) as const;

export type DiscountAction =
  | ReturnType<typeof discountsLoadStart>
  | ReturnType<typeof discountsLoadSuccess>
  | ReturnType<typeof discountsSaveStart>
  | ReturnType<typeof discountsSaveEnd>
  | ReturnType<typeof discountsError>;
