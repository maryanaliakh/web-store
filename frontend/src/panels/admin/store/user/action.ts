import type { User } from "../../../../types/user.ts";
import { LOAD_USER, CLEAR_USER, USER_LOADING } from "./types.ts";

import type { LoadUserAction, ClearUserAction, UserLoadingAction } from "./types.ts";

export const loadUserAction = (data: User): LoadUserAction => {
  return {
    type: LOAD_USER,
    payload: { data },
  };
};

export const clearUserAction = (): ClearUserAction => {
  return {
    type: CLEAR_USER,
  };
};

export const setUserLoadingAction = (loading: boolean): UserLoadingAction => {
  return {
    type: USER_LOADING,
    payload: { loading },
  };
};
