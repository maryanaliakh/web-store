import * as t from "./types.ts";

const initialState: t.SubcategoriesState = {
  items: [],
  loading: false,
  saving: false,
  error: null,
  selected: null,
  detailsLoading: false,
  detailsError: null,
};

export function subcategoryReducer(
  state: t.SubcategoriesState = initialState,
  action: t.SubcategoryActions
): t.SubcategoriesState {
  switch (action.type) {
    case t.LOAD_SUBCATEGORIES:
      return { ...state, items: action.payload };

    case t.SET_SUBCATEGORIES_LOADING:
      return { ...state, loading: action.payload };

    case t.SET_SUBCATEGORY_SAVING:
      return { ...state, saving: action.payload };

    case t.SET_SUBCATEGORIES_ERROR:
      return { ...state, error: action.payload };

    case t.LOAD_SUBCATEGORY_DETAILS:
      return { ...state, selected: action.payload };

    case t.SET_SUBCATEGORY_DETAILS_LOADING:
      return { ...state, detailsLoading: action.payload };

    case t.SET_SUBCATEGORY_DETAILS_ERROR:
      return { ...state, detailsError: action.payload };

    case t.CLEAR_SUBCATEGORY_DETAILS:
      return {
        ...state,
        selected: null,
        detailsError: null,
      };

    default:
      return state;
  }
}
