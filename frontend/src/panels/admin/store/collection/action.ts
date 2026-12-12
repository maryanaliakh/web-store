import { createAction } from "@reduxjs/toolkit";
import type { Collection, CollectionProduct } from "../../api/collection.ts";

export const setCollections = createAction<Collection[]>("adminCollections/setCollections");
export const setSelectedCollection = createAction<Collection | null>("adminCollections/setSelectedCollection");
export const setCollectionsLoading = createAction<boolean>("adminCollections/setCollectionsLoading");
export const setCollectionSaving = createAction<boolean>("adminCollections/setCollectionSaving");
export const setCollectionsError = createAction<string | null>("adminCollections/setCollectionsError");

export const setCollectionProducts = createAction<CollectionProduct[]>("adminCollections/setProducts");
export const setCollectionProductsLoading = createAction<boolean>("adminCollections/setProductsLoading");
export const setCollectionProductsError = createAction<string | null>("adminCollections/setProductsError");
