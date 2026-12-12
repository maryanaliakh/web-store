import {
  LOAD_DASHBOARD,
  DASHBOARD_LOADING,
  DASHBOARD_ERROR,
  CLEAR_DASHBOARD,
  DashboardState,
  DashboardActions,
} from "./types.ts";

const initialDashboardState: DashboardState = {
  data: null,
  loading: true,
  error: null,
};

export const dashboardReducer = (
  state: DashboardState = initialDashboardState,
  action: DashboardActions
): DashboardState => {
  switch (action.type) {
    case LOAD_DASHBOARD:
      return {
        ...state,
        data: action.payload.data,
      };

    case DASHBOARD_LOADING:
      return {
        ...state,
        loading: action.payload.loading,
      };

    case DASHBOARD_ERROR:
      return {
        ...state,
        error: action.payload.error,
      };

    case CLEAR_DASHBOARD:
      return initialDashboardState;

    default:
      return state;
  }
};
