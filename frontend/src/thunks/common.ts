import type { Action, ThunkDispatch } from "@reduxjs/toolkit";
import { push } from "redux-first-history";
import { updateUrlFilter } from "../common/helpers";

export const modifyUrlThunk = (key: string, value: string | string[]) => {
  return (dispatch: ThunkDispatch<unknown, void, Action>) => {
    const search = updateUrlFilter(window.location.search, key, value);
    const params = new URLSearchParams(search);

    if (key !== "page" && window.location.pathname.includes("/admin/")) {
      params.delete("page");
    }

    dispatch(
      push({
        search: params.toString(),
      })
    );
  };
};

export const clearSearchThunk = () => {
  return (dispatch: ThunkDispatch<unknown, void, Action>) => {
    dispatch(
      push({
        pathname: window.location.pathname,
        search: "",
      })
    );
  };
};

export const selectPanelFiltersThunk = (gender: "men" | "women", key?: string, value?: string) => {
  return (dispatch: ThunkDispatch<unknown, void, Action>) => {
    const params = new URLSearchParams(window.location.search);

    ["q", "category", "subcategory", "collection", "discount"].forEach((param) => {
      params.delete(param);
    });

    params.set("gender", gender);

    if (key && value) {
      params.set(key, value);
    }

    dispatch(
      push({
        pathname: "/products",
        search: params.toString(),
      })
    );
  };
};
