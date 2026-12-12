import type { ContentRow } from "../../api/content";
import { initialMutationState, initialResource } from "../resource";
import type { MutationState, Resource } from "../resource";

export interface ContentState {
  items: Resource<ContentRow[]>;
  mutation: MutationState;
}

export const initialContentState: ContentState = {
  items: initialResource<ContentRow[]>([]),
  mutation: initialMutationState,
};
