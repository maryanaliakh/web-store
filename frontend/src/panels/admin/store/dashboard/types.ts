import type { UnknownAction } from "@reduxjs/toolkit";

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  description?: string;
}

export interface RecentOrder {
  id: number;
  customerName: string;
  customerEmail: string;
  status: string;
  total: number;
  createdAt: string | null;
}

export interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  customers: number;
  pendingOrders: number;
  lowStock: number;
  totalOrderValue: number;
  recentOrders: RecentOrder[];
}

export interface DashboardState {
  data: DashboardStats | null;
  loading: boolean;
  error: string | null;
}

export const LOAD_DASHBOARD = "ADMIN_DASHBOARD/LOAD";
export const DASHBOARD_LOADING = "ADMIN_DASHBOARD/LOADING";
export const DASHBOARD_ERROR = "ADMIN_DASHBOARD/ERROR";
export const CLEAR_DASHBOARD = "ADMIN_DASHBOARD/CLEAR";

export interface LoadDashboardAction extends UnknownAction {
  type: typeof LOAD_DASHBOARD;
  payload: {
    data: DashboardStats;
  };
}

export interface DashboardLoadingAction extends UnknownAction {
  type: typeof DASHBOARD_LOADING;
  payload: {
    loading: boolean;
  };
}

export interface DashboardErrorAction extends UnknownAction {
  type: typeof DASHBOARD_ERROR;
  payload: {
    error: string | null;
  };
}

export interface ClearDashboardAction extends UnknownAction {
  type: typeof CLEAR_DASHBOARD;
}

export type DashboardActions =
  LoadDashboardAction | DashboardLoadingAction | DashboardErrorAction | ClearDashboardAction;
