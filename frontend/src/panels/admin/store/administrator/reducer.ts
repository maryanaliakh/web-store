import type { UnknownAction } from "@reduxjs/toolkit";
import { CLEAR_USER } from "../user/types";
import { reduceResource, reduceMutation } from "../resource";
import { initialAdministratorState } from "./types";
import type { AdministratorState } from "./types";

export function administratorReducer(
  state: AdministratorState = initialAdministratorState,
  action: UnknownAction
): AdministratorState {
  if (action.type === CLEAR_USER) return initialAdministratorState;
  if (!action.type.startsWith("administrator/")) return state;
  return {
    staff: reduceResource(state.staff, initialAdministratorState.staff, "administrator/staff", action),
    audit: reduceResource(state.audit, initialAdministratorState.audit, "administrator/audit", action),
    integrations: reduceResource(
      state.integrations,
      initialAdministratorState.integrations,
      "administrator/integrations",
      action
    ),
    notifications: reduceResource(
      state.notifications,
      initialAdministratorState.notifications,
      "administrator/notifications",
      action
    ),
    mutation: reduceMutation(state.mutation, "administrator", action),
  };
}
