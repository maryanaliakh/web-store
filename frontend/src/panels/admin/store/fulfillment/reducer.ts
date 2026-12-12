import type { UnknownAction } from "@reduxjs/toolkit";
import { CLEAR_USER } from "../user/types";
import { reduceResource, reduceMutation } from "../resource";
import { initialFulfillmentState } from "./types";
import type { FulfillmentState } from "./types";

export function fulfillmentReducer(
  state: FulfillmentState = initialFulfillmentState,
  action: UnknownAction
): FulfillmentState {
  if (action.type === CLEAR_USER) return initialFulfillmentState;
  if (!action.type.startsWith("fulfillment/")) return state;
  return {
    payments: reduceResource(state.payments, initialFulfillmentState.payments, "fulfillment/payments", action),
    returns: reduceResource(state.returns, initialFulfillmentState.returns, "fulfillment/returns", action),
    selectedReturn: reduceResource(
      state.selectedReturn,
      initialFulfillmentState.selectedReturn,
      "fulfillment/selectedReturn",
      action
    ),
    mutation: reduceMutation(state.mutation, "fulfillment", action),
  };
}
