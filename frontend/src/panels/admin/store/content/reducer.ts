import type { UnknownAction } from "@reduxjs/toolkit";
import { CLEAR_USER } from "../user/types";
import { reduceResource, reduceMutation } from "../resource";
import { initialContentState } from "./types";
import type { ContentState } from "./types";

export function contentReducer(state: ContentState = initialContentState, action: UnknownAction): ContentState {
  if (action.type === CLEAR_USER) return initialContentState;
  if (!action.type.startsWith("content/")) return state;
  return {
    items: reduceResource(state.items, initialContentState.items, "content/items", action),
    mutation: reduceMutation(state.mutation, "content", action),
  };
}
