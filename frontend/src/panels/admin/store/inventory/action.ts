import type { InventoryResult, Movement, Variant } from "../../api/inventory";
import { resourceActions, mutationActions } from "../resource";

export const listActions = resourceActions<InventoryResult>("inventory/list");
export const variantActions = resourceActions<Variant | null>("inventory/variant");
export const historyActions = resourceActions<Movement[]>("inventory/history");
export const saveActions = mutationActions("inventory");
