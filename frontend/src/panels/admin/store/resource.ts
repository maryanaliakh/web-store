import type { UnknownAction } from "@reduxjs/toolkit";

export interface Resource<T> {
  data: T;
  key: string | null;
  requestId: number;
  loading: boolean;
  error: string;
}

export interface MutationState {
  pending: number;
  error: string;
}

export const initialResource = <T>(data: T): Resource<T> => ({
  data,
  key: null,
  requestId: 0,
  loading: false,
  error: "",
});
export const initialMutationState: MutationState = { pending: 0, error: "" };

export function resourceActions<T>(prefix: string) {
  return {
    start: (key: string, requestId: number) => ({ type: `${prefix}/LOAD_START`, key, requestId }),
    success: (key: string, requestId: number, data: T) => ({ type: `${prefix}/LOAD_SUCCESS`, key, requestId, data }),
    failure: (key: string, requestId: number, error: string) => ({
      type: `${prefix}/LOAD_ERROR`,
      key,
      requestId,
      error,
    }),
  };
}

export function reduceResource<T>(
  state: Resource<T>,
  initial: Resource<T>,
  prefix: string,
  action: UnknownAction
): Resource<T> {
  if (action.type === `${prefix}/LOAD_START`) {
    return { ...initial, key: action.key as string, requestId: action.requestId as number, loading: true };
  }
  if (state.requestId !== action.requestId || state.key !== action.key) return state;
  switch (action.type) {
    case `${prefix}/LOAD_SUCCESS`:
      return { ...state, data: action.data as T, loading: false, error: "" };
    case `${prefix}/LOAD_ERROR`:
      return { ...state, loading: false, error: action.error as string };
    default:
      return state;
  }
}

export function mutationActions(prefix: string) {
  return {
    start: () => ({ type: `${prefix}/SAVE_START` }),
    end: (error = "") => ({ type: `${prefix}/SAVE_END`, error }),
  };
}

export function reduceMutation(state: MutationState, prefix: string, action: UnknownAction): MutationState {
  switch (action.type) {
    case `${prefix}/SAVE_START`:
      return { pending: state.pending + 1, error: "" };
    case `${prefix}/SAVE_END`:
      return { pending: Math.max(0, state.pending - 1), error: String(action.error ?? "") };
    default:
      return state;
  }
}
