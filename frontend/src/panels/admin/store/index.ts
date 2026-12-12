import { inventoryReducer } from "./inventory/reducer";
import { contentReducer } from "./content/reducer";
import { fulfillmentReducer } from "./fulfillment/reducer";
import { administratorReducer } from "./administrator/reducer";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { createReduxHistoryContext } from "redux-first-history";
import { createBrowserHistory } from "history";
import { userReducer } from "./user/reducer.ts";
import { productReducer } from "./product/reducer.ts";
import { dashboardReducer } from "./dashboard/reducer.ts";
import { categoryReducer } from "./category/reducer.ts";
import { subcategoryReducer } from "./subcategory/reducer.ts";
import { collectionReducer } from "./collection/reducer.ts";
import { orderReducer } from "./order/reducer.ts";
import { customerReducer } from "./customer/reducer.ts";
import { discountReducer } from "./discount/reducer.ts";
import { settingsReducer } from "./settings/reducer.ts";
import type { ThunkDispatch } from "@reduxjs/toolkit";
import type { UnknownAction } from "@reduxjs/toolkit";

const { routerReducer, routerMiddleware, createReduxHistory } = createReduxHistoryContext({
  history: createBrowserHistory(),
});

export const rootReducer = combineReducers({
  inventory: inventoryReducer,
  content: contentReducer,
  fulfillment: fulfillmentReducer,
  administrator: administratorReducer,
  user: userReducer,
  products: productReducer,
  dashboard: dashboardReducer,
  router: routerReducer,
  categories: categoryReducer,
  subcategories: subcategoryReducer,
  collections: collectionReducer,
  orders: orderReducer,
  customer: customerReducer,
  discount: discountReducer,
  settings: settingsReducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(routerMiddleware),
});

export const history = createReduxHistory(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch & ThunkDispatch<RootState, undefined, UnknownAction>;
