import type { UnknownAction } from "@reduxjs/toolkit";
import { CLEAR_USER } from "../user/types";
import { reduceResource, reduceMutation } from "../resource";
import { initialInventoryState } from "./types";
import type { InventoryState } from "./types";

export function inventoryReducer(state: InventoryState = initialInventoryState, action: UnknownAction): InventoryState {
  if (action.type === CLEAR_USER) return initialInventoryState;
  if (!action.type.startsWith("inventory/")) return state;
  return {
    list: reduceResource(state.list, initialInventoryState.list, "inventory/list", action),
    variant: reduceResource(state.variant, initialInventoryState.variant, "inventory/variant", action),
    history: reduceResource(state.history, initialInventoryState.history, "inventory/history", action),
    mutation: reduceMutation(state.mutation, "inventory", action),
  };
}
