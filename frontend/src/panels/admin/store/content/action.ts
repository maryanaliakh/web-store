import type { ContentRow } from "../../api/content";
import { resourceActions, mutationActions } from "../resource";

export const itemsActions = resourceActions<ContentRow[]>("content/items");
export const saveActions = mutationActions("content");
