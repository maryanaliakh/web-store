import type { RootState } from "../store";

export const dashboardSelector = (state: RootState) => state.dashboard.data;

export const dashboardLoadingSelector = (state: RootState) => state.dashboard.loading;

export const dashboardErrorSelector = (state: RootState) => state.dashboard.error;
