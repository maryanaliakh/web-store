import { useMemo } from "react";
import { useAdminResource } from "./useAdminResource";
import * as selectors from "../selectors/fulfillment";
import * as thunk from "../thunks/fulfillment";
import { initialFulfillmentState } from "../store/fulfillment/types";

export function usePayments(page: number) {
  const load = useMemo(() => thunk.fetchPaymentsThunk(page), [page]);
  return useAdminResource(
    String(page),
    initialFulfillmentState.payments.data,
    selectors.fulfillmentPaymentsSelector,
    load
  );
}

export function useReturns(page: number) {
  const load = useMemo(() => thunk.fetchReturnsThunk(page), [page]);
  return useAdminResource(
    String(page),
    initialFulfillmentState.returns.data,
    selectors.fulfillmentReturnsSelector,
    load
  );
}

export function useReturn(id: string) {
  const load = useMemo(() => thunk.fetchReturnThunk(id), [id]);
  return useAdminResource(id, initialFulfillmentState.selectedReturn.data, selectors.fulfillmentReturnSelector, load);
}
