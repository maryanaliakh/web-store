import type { Collection, CollectionProduct } from "../../api/collection.ts";

export interface CollectionState {
  items: Collection[];
  products: CollectionProduct[];
  productsLoading: boolean;
  productsError: string | null;
  selected: Collection | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

export type { Collection };
