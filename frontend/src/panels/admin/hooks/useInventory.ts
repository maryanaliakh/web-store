import { useMemo } from "react";
import { useAdminResource } from "./useAdminResource";
import type { InventoryFilters, StockHistoryQuery } from "../api/inventory";
import { inventoryQuery, stockHistoryKey } from "../api/inventory";
import * as selectors from "../selectors/inventory";
import * as thunk from "../thunks/inventory";
import { initialInventoryState } from "../store/inventory/types";

export function useInventory({ q, threshold, low, page }: InventoryFilters) {
  const load = useMemo(() => thunk.fetchInventoryThunk({ q, threshold, low, page }), [q, threshold, low, page]);
  return useAdminResource(
    inventoryQuery({ q, threshold, low, page }),
    initialInventoryState.list.data,
    selectors.inventoryListSelector,
    load
  );
}

export function useVariant(id: string) {
  const load = useMemo(() => thunk.fetchVariantThunk(id), [id]);
  return useAdminResource(id, initialInventoryState.variant.data, selectors.inventoryVariantSelector, load);
}

export function useStockHistory({ id, page }: StockHistoryQuery) {
  const load = useMemo(() => thunk.fetchStockHistoryThunk({ id, page }), [id, page]);
  return useAdminResource(
    stockHistoryKey({ id, page }),
    initialInventoryState.history.data,
    selectors.inventoryHistorySelector,
    load
  );
}
