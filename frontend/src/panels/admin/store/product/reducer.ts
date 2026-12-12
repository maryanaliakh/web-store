import {
  LOAD_PRODUCT,
  PRODUCT_LOADING,
  PRODUCT_ERROR,
  CLEAR_PRODUCT,
  ProductsState,
  LOAD_PRODUCT_DETAILS,
  PRODUCT_DETAILS_LOADING,
  PRODUCT_DETAILS_ERROR,
  PRODUCT_SAVING,
  CLEAR_PRODUCT_DETAILS,
  ProductActions,
  LOAD_PRODUCT_OPTIONS,
  PRODUCT_OPTIONS_LOADING,
  PRODUCT_OPTIONS_ERROR,
  REMOVE_PRODUCT_IMAGE,
  REMOVE_PRODUCT_VARIANT,
} from "./types.ts";

const initialProductsState: ProductsState = {
  data: [],
  loading: false,
  error: null,
  total: 0,
  totalPages: 0,
  selectedProduct: null,
  detailsLoading: false,
  detailsError: null,
  saving: false,
  options: null,
  optionsLoading: false,
  optionsError: null,
};

export const productReducer = (state: ProductsState = initialProductsState, action: ProductActions): ProductsState => {
  switch (action.type) {
    case LOAD_PRODUCT:
      return {
        ...state,
        data: action.payload.products,
        total: action.payload.total,
        totalPages: action.payload.totalPages,
      };

    case PRODUCT_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case PRODUCT_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    case CLEAR_PRODUCT:
      return initialProductsState;

    case LOAD_PRODUCT_DETAILS:
      return {
        ...state,
        selectedProduct: action.payload,
        detailsError: null,
      };

    case PRODUCT_DETAILS_LOADING:
      return {
        ...state,
        detailsLoading: action.payload,
      };

    case PRODUCT_DETAILS_ERROR:
      return {
        ...state,
        detailsError: action.payload,
      };

    case PRODUCT_SAVING:
      return {
        ...state,
        saving: action.payload,
      };

    case CLEAR_PRODUCT_DETAILS:
      return {
        ...state,
        selectedProduct: null,
        detailsLoading: false,
        detailsError: null,
        saving: false,
      };

    case LOAD_PRODUCT_OPTIONS:
      return {
        ...state,
        options: action.payload,
        optionsError: null,
      };

    case PRODUCT_OPTIONS_LOADING:
      return {
        ...state,
        optionsLoading: action.payload,
      };

    case PRODUCT_OPTIONS_ERROR:
      return {
        ...state,
        optionsError: action.payload,
      };

    case REMOVE_PRODUCT_IMAGE:
      return {
        ...state,
        selectedProduct: state.selectedProduct
          ? {
              ...state.selectedProduct,
              images: state.selectedProduct.images.filter((image) => image.id !== action.payload),
            }
          : null,
      };

    case REMOVE_PRODUCT_VARIANT:
      return {
        ...state,
        selectedProduct: state.selectedProduct
          ? {
              ...state.selectedProduct,
              variants: state.selectedProduct.variants.filter((variant) => variant.id !== action.payload),
            }
          : null,
      };

    default:
      return state;
  }
};
