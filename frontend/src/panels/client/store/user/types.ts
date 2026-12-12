import type { User } from "../../../../types/user.ts";
export type { User } from "../../../../types/user.ts";

export interface UserState {
  data: User | null;
}

export const LOAD_USER = "USER/LOAD";
export const CLEAR_USER = "USER/CLEAR";

export interface LoadUserAction {
  type: typeof LOAD_USER;
  payload: {
    data: User;
  };
}

export interface ClearUserAction {
  type: typeof CLEAR_USER;
}

export type UserActions = LoadUserAction | ClearUserAction;
