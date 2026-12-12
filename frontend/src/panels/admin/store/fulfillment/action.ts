import type { Payment, Return } from "../../api/fulfillment";
import { resourceActions, mutationActions } from "../resource";

export const paymentsActions = resourceActions<Payment[]>("fulfillment/payments");
export const returnsActions = resourceActions<Return[]>("fulfillment/returns");
export const selectedReturnActions = resourceActions<Return | null>("fulfillment/selectedReturn");
export const saveActions = mutationActions("fulfillment");
