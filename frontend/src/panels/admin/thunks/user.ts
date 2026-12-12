import type { Action, ThunkDispatch } from "@reduxjs/toolkit";
import type { RootState } from "../store";

import * as action from "../store/user/action.ts";
import * as api from "../api/user.ts";

import { createUserThunks } from "../../../thunks/user.ts";

const userThunks = createUserThunks<RootState>(action, {
  getUser: api.getCurrentUser,
  canAccess: (user) => user.role === "admin",
});

export const { loginUserThunk, logoutUserThunk } = userThunks;

export const getCurrentUserThunk = () => {
  return async (dispatch: ThunkDispatch<RootState, void, Action>) => {
    dispatch(action.setUserLoadingAction(true));

    try {
      return await dispatch(userThunks.getCurrentUserThunk());
    } finally {
      dispatch(action.setUserLoadingAction(false));
    }
  };
};

export const updateProfileThunk = (name: string) => async (dispatch: ThunkDispatch<RootState, void, Action>) => {
  const user = await api.updateProfile(name);
  dispatch(action.loadUserAction(user));
};

export const changePasswordThunk = (currentPassword: string, newPassword: string) => async () => {
  await api.changePassword(currentPassword, newPassword);
};
