import {
  LOAD_DASHBOARD,
  DASHBOARD_LOADING,
  DASHBOARD_ERROR,
  CLEAR_DASHBOARD,
  type DashboardStats,
  type DashboardActions,
} from "./types.ts";

export const loadDashboardAction = (data: DashboardStats): DashboardActions => {
  return {
    type: LOAD_DASHBOARD,
    payload: { data },
  };
};

export const DashboardLoadingAction = (loading: boolean): DashboardActions => {
  return {
    type: DASHBOARD_LOADING,
    payload: { loading },
  };
};

export const DashboardErrorAction = (error: string | null): DashboardActions => {
  return {
    type: DASHBOARD_ERROR,
    payload: { error },
  };
};

export const clearDashboardAction = (): DashboardActions => {
  return {
    type: CLEAR_DASHBOARD,
  };
};
