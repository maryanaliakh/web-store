import type { InventoryResult, Movement, Variant } from "../../api/inventory";
import { initialMutationState, initialResource } from "../resource";
import type { MutationState, Resource } from "../resource";

export interface InventoryState {
  list: Resource<InventoryResult>;
  variant: Resource<Variant | null>;
  history: Resource<Movement[]>;
  mutation: MutationState;
}

export const initialInventoryState: InventoryState = {
  list: initialResource<InventoryResult>({ rows: [], total: 0, page: 1 }),
  variant: initialResource<Variant | null>(null),
  history: initialResource<Movement[]>([]),
  mutation: initialMutationState,
};
