import type { RootState } from "../store";

export const inventoryStateSelector = (state: RootState) => state.inventory;
export const inventoryListSelector = (state: RootState) => inventoryStateSelector(state).list;
export const inventoryVariantSelector = (state: RootState) => inventoryStateSelector(state).variant;
export const inventoryHistorySelector = (state: RootState) => inventoryStateSelector(state).history;
export const inventorySavingSelector = (state: RootState) => inventoryStateSelector(state).mutation.pending > 0;
export const inventoryErrorSelector = (state: RootState) => inventoryStateSelector(state).mutation.error;
