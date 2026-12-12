import type { AppDispatch } from "../store";
import { getDashboardStats } from "../api/dashboard.ts";
import { loadDashboardAction, DashboardLoadingAction, DashboardErrorAction } from "../store/dashboard/action.ts";

export const getDashboardThunk = () => async (dispatch: AppDispatch) => {
  dispatch(DashboardLoadingAction(true));
  dispatch(DashboardErrorAction(null));

  try {
    const data = await getDashboardStats();

    dispatch(loadDashboardAction(data));

    return data;
  } catch (error) {
    dispatch(DashboardErrorAction(error instanceof Error ? error.message : "Failed to load dashboard"));

    throw error;
  } finally {
    dispatch(DashboardLoadingAction(false));
  }
};
