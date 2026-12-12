import type { User } from "../../../../types/user.ts";
export type { User } from "../../../../types/user.ts";
import type { UnknownAction } from "@reduxjs/toolkit";

export interface UserState {
  data: User | null;
  loading: boolean;
}

export const LOAD_USER = "ADMIN_USER/LOAD";
export const CLEAR_USER = "ADMIN_USER/CLEAR";
export const USER_LOADING = "ADMIN_USER/LOADING";

export interface LoadUserAction extends UnknownAction {
  type: typeof LOAD_USER;
  payload: {
    data: User;
  };
}

export interface ClearUserAction extends UnknownAction {
  type: typeof CLEAR_USER;
}

export interface UserLoadingAction extends UnknownAction {
  type: typeof USER_LOADING;
  payload: {
    loading: boolean;
  };
}

export type UserActions = LoadUserAction | ClearUserAction | UserLoadingAction;
