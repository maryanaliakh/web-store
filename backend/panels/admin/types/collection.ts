export interface Collection {
  id: number;
  name: string;
  image_1: string | null;
  image_2: string | null;
  image_3: string | null;
  is_active: boolean;
  sort_order: number;
}

export interface CreateCollectionInput {
  product_ids?: number[];
  name: string;
  image_1?: string | null;
  image_2?: string | null;
  image_3?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface UpdateCollectionInput {
  product_ids?: number[];
  name?: string;
  image_1?: string | null;
  image_2?: string | null;
  image_3?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface ReorderCollectionsInput {
  ids: number[];
}

export interface CollectionProductsInput {
  productIds: number[];
}
