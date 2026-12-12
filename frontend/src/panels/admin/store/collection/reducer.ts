import { createReducer } from "@reduxjs/toolkit";
import type { CollectionState } from "./types.ts";
import {
  setCollectionProducts,
  setCollectionProductsLoading,
  setCollectionProductsError,
  setCollections,
  setSelectedCollection,
  setCollectionsLoading,
  setCollectionSaving,
  setCollectionsError,
} from "./action.ts";

const initialState: CollectionState = {
  items: [],
  products: [],
  productsLoading: false,
  productsError: null,
  selected: null,
  loading: false,
  saving: false,
  error: null,
};

export const collectionReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(setCollectionProducts, (state, action) => {
      state.products = action.payload;
    })
    .addCase(setCollectionProductsLoading, (state, action) => {
      state.productsLoading = action.payload;
    })
    .addCase(setCollectionProductsError, (state, action) => {
      state.productsError = action.payload;
    })
    .addCase(setCollections, (state, action) => {
      state.items = action.payload;
    })
    .addCase(setSelectedCollection, (state, action) => {
      state.selected = action.payload;
    })
    .addCase(setCollectionsLoading, (state, action) => {
      state.loading = action.payload;
    })
    .addCase(setCollectionSaving, (state, action) => {
      state.saving = action.payload;
    })
    .addCase(setCollectionsError, (state, action) => {
      state.error = action.payload;
    });
});

// Compatibility for existing imports from reducer.ts
export {
  setCollections,
  setSelectedCollection,
  setCollectionsLoading,
  setCollectionSaving,
  setCollectionsError,
} from "./action.ts";
