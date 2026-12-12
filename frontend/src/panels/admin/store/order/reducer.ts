import { createReducer } from "@reduxjs/toolkit";
import type { OrderState } from "./types.ts";
import {
  setOrders,
  setSelectedOrder,
  setOrdersLoading,
  setOrderDetailsLoading,
  setOrderSaving,
  setOrdersError,
} from "./action.ts";

const initialState: OrderState = {
  data: [],
  total: 0,
  totalPages: 0,
  loading: false,
  selected: null,
  detailsLoading: false,
  saving: false,
  error: null,
};

export const orderReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setOrders, (state, action) => {
      state.data = action.payload.data;
      state.total = action.payload.total;
      state.totalPages = action.payload.totalPages;
    })
    .addCase(setSelectedOrder, (state, action) => {
      state.selected = action.payload;
    })
    .addCase(setOrdersLoading, (state, action) => {
      state.loading = action.payload;
    })
    .addCase(setOrderDetailsLoading, (state, action) => {
      state.detailsLoading = action.payload;
    })
    .addCase(setOrderSaving, (state, action) => {
      state.saving = action.payload;
    })
    .addCase(setOrdersError, (state, action) => {
      state.error = action.payload;
    });
});

// Compatibility for components that used imports from reducer.ts
export {
  setOrders,
  setSelectedOrder,
  setOrdersLoading,
  setOrderDetailsLoading,
  setOrderSaving,
  setOrdersError,
} from "./action.ts";
