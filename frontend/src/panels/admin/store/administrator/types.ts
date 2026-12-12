import type { Audit, Integrations, Notifications, Staff } from "../../api/administrator";
import { initialMutationState, initialResource } from "../resource";
import type { MutationState, Resource } from "../resource";

export interface AdministratorState {
  staff: Resource<Staff[]>;
  audit: Resource<Audit[]>;
  integrations: Resource<Integrations | null>;
  notifications: Resource<Notifications | null>;
  mutation: MutationState;
}

export const initialAdministratorState: AdministratorState = {
  staff: initialResource<Staff[]>([]),
  audit: initialResource<Audit[]>([]),
  integrations: initialResource<Integrations | null>(null),
  notifications: initialResource<Notifications | null>(null),
  mutation: initialMutationState,
};
