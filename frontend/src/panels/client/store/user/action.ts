import type { User } from "../../../../types/user.ts";
import { LOAD_USER, CLEAR_USER } from "./types.ts";
import type { LoadUserAction, ClearUserAction } from "./types.ts";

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
