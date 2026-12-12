import type { RootState } from "../store";
import * as action from "../store/user/action.ts";
import { createUserThunks } from "../../../thunks/user.ts";

export const { createUserThunk, loginUserThunk, getCurrentUserThunk, logoutUserThunk } =
  createUserThunks<RootState>(action);
