import type { Payment, Return } from "../../api/fulfillment";
import { initialMutationState, initialResource } from "../resource";
import type { MutationState, Resource } from "../resource";

export interface FulfillmentState {
  payments: Resource<Payment[]>;
  returns: Resource<Return[]>;
  selectedReturn: Resource<Return | null>;
  mutation: MutationState;
}

export const initialFulfillmentState: FulfillmentState = {
  payments: initialResource<Payment[]>([]),
  returns: initialResource<Return[]>([]),
  selectedReturn: initialResource<Return | null>(null),
  mutation: initialMutationState,
};
