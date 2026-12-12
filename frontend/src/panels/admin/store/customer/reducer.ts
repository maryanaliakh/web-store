import {
  initialCustomersState,
  LOAD_CUSTOMERS,
  SET_CUSTOMERS_LOADING,
  SET_CUSTOMERS_ERROR,
  LOAD_CUSTOMER_DETAILS,
  CUSTOMER_DETAILS_LOADING,
  CUSTOMER_DETAILS_ERROR,
  CLEAR_CUSTOMER_DETAILS,
  SET_CUSTOMER_SAVING,
  SET_CUSTOMER_SAVING_ERROR,
  UPDATE_CUSTOMER,
} from "./types.ts";
import type { CustomersState, CustomerActions } from "./types.ts";

export function customerReducer(
  state: CustomersState = initialCustomersState,
  action: CustomerActions
): CustomersState {
  switch (action.type) {
    case LOAD_CUSTOMERS:
      return {
        ...state,
        items: action.payload.data,
        total: action.payload.total,
        page: action.payload.page,
        limit: action.payload.limit,
        totalPages: action.payload.totalPages,
      };

    case SET_CUSTOMERS_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    case SET_CUSTOMERS_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    case LOAD_CUSTOMER_DETAILS:
      return {
        ...state,
        selectedCustomer: action.payload,
      };

    case CUSTOMER_DETAILS_LOADING:
      return {
        ...state,
        detailsLoading: action.payload,
      };

    case CUSTOMER_DETAILS_ERROR:
      return {
        ...state,
        detailsError: action.payload,
      };

    case CLEAR_CUSTOMER_DETAILS:
      return {
        ...state,
        selectedCustomer: null,
        detailsLoading: false,
        detailsError: null,
        savingError: null,
      };

    case SET_CUSTOMER_SAVING:
      return {
        ...state,
        saving: action.payload,
      };

    case SET_CUSTOMER_SAVING_ERROR:
      return {
        ...state,
        savingError: action.payload,
      };

    case UPDATE_CUSTOMER:
      return {
        ...state,
        selectedCustomer: action.payload,
        items: state.items.map((customer) =>
          customer.id === action.payload.id
            ? {
                ...customer,
                is_blocked: action.payload.is_blocked,
                blocked_at: action.payload.blocked_at,
              }
            : customer
        ),
      };

    default:
      return state;
  }
}
