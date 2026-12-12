import { useMemo } from "react";
import { useAdminResource } from "./useAdminResource";
import * as selectors from "../selectors/content";
import * as thunk from "../thunks/content";
import { initialContentState } from "../store/content/types";

export function useContent() {
  const load = useMemo(() => thunk.fetchContentThunk(), []);
  return useAdminResource("all", initialContentState.items.data, selectors.contentContentSelector, load);
}
