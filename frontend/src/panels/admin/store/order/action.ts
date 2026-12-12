import { createAction } from "@reduxjs/toolkit";
import type { Order, OrderPage } from "./types.ts";

export const setOrders = createAction<OrderPage>("adminOrders/setOrders");
export const setSelectedOrder = createAction<Order | null>("adminOrders/setSelectedOrder");
export const setOrdersLoading = createAction<boolean>("adminOrders/setOrdersLoading");
export const setOrderDetailsLoading = createAction<boolean>("adminOrders/setOrderDetailsLoading");
export const setOrderSaving = createAction<boolean>("adminOrders/setOrderSaving");
export const setOrdersError = createAction<string | null>("adminOrders/setOrdersError");
