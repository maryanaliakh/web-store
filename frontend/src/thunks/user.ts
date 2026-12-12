import type { Action, ThunkDispatch } from "@reduxjs/toolkit";
import type { CreateUserData, LoginUserData } from "../types/auth";
import type { User } from "../types/user";

import * as api from "../api/user";

interface UserActions {
  loadUserAction: (user: User) => Action;
  clearUserAction: () => Action;
}

interface UserThunkOptions {
  getUser?: () => Promise<User>;
  canAccess?: (user: User) => boolean;
}

export function createUserThunks<State>(action: UserActions, options: UserThunkOptions = {}) {
  type Dispatch = ThunkDispatch<State, void, Action>;

  const getUser = options.getUser ?? api.getCurrentUser;
  const canAccess = options.canAccess ?? (() => true);

  const createUserThunk = (data: CreateUserData) => {
    return async (dispatch: Dispatch) => {
      const user = await api.createUser(data);

      if (!canAccess(user)) {
        dispatch(action.clearUserAction());
        return null;
      }

      dispatch(action.loadUserAction(user));
      return user;
    };
  };

  const loginUserThunk = (data: LoginUserData) => {
    return async (dispatch: Dispatch) => {
      const user = await api.loginUser(data);

      if (!canAccess(user)) {
        dispatch(action.clearUserAction());
        return null;
      }

      dispatch(action.loadUserAction(user));
      return user;
    };
  };

  const getCurrentUserThunk = () => {
    return async (dispatch: Dispatch) => {
      try {
        const user = await getUser();

        if (!canAccess(user)) {
          dispatch(action.clearUserAction());
          return null;
        }

        dispatch(action.loadUserAction(user));
        return user;
      } catch {
        dispatch(action.clearUserAction());
        return null;
      }
    };
  };

  const logoutUserThunk = () => {
    return async (dispatch: Dispatch) => {
      await api.logoutUser();
      dispatch(action.clearUserAction());
    };
  };

  return {
    createUserThunk,
    loginUserThunk,
    getCurrentUserThunk,
    logoutUserThunk,
  };
}
