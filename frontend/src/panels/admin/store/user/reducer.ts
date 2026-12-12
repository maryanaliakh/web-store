import { type UserActions, type UserState, LOAD_USER, CLEAR_USER, USER_LOADING } from "./types.ts";

const initialUserState: UserState = {
  data: null,
  loading: true,
};

export const userReducer = (state = initialUserState, action: UserActions): UserState => {
  switch (action.type) {
    case LOAD_USER:
      return {
        ...state,
        data: action.payload.data,
      };

    case CLEAR_USER:
      return {
        ...state,
        data: null,
      };

    case USER_LOADING:
      return {
        ...state,
        loading: action.payload.loading,
      };

    default:
      return state;
  }
};
