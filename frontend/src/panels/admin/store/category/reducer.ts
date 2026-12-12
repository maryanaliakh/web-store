import {
  initialCategoriesState,
  LOAD_CATEGORIES,
  SET_CATEGORIES_LOADING,
  SET_CATEGORY_SAVING,
  SET_CATEGORIES_ERROR,
  LOAD_CATEGORY_DETAILS,
  CATEGORY_DETAILS_LOADING,
  CATEGORY_DETAILS_ERROR,
  CLEAR_CATEGORY_DETAILS,
} from "./types.ts";

import type { CategoriesState, CategoryActions } from "./types.ts";

export function categoryReducer(
  state: CategoriesState = initialCategoriesState,
  action: CategoryActions
): CategoriesState {
  switch (action.type) {
    case LOAD_CATEGORIES:
      return {
        ...state,
        items: action.payload,
      };

    case SET_CATEGORIES_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case SET_CATEGORY_SAVING:
      return {
        ...state,
        saving: action.payload,
      };

    case SET_CATEGORIES_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    case LOAD_CATEGORY_DETAILS:
      return {
        ...state,
        selectedCategory: action.payload,
      };

    case CATEGORY_DETAILS_LOADING:
      return {
        ...state,
        detailsLoading: action.payload,
      };

    case CATEGORY_DETAILS_ERROR:
      return {
        ...state,
        detailsError: action.payload,
      };

    case CLEAR_CATEGORY_DETAILS:
      return {
        ...state,
        selectedCategory: null,
        detailsLoading: false,
        detailsError: null,
      };

    default:
      return state;
  }
}
