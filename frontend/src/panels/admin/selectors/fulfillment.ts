import type { RootState } from "../store";

export const fulfillmentStateSelector = (state: RootState) => state.fulfillment;
export const fulfillmentPaymentsSelector = (state: RootState) => fulfillmentStateSelector(state).payments;
export const fulfillmentReturnsSelector = (state: RootState) => fulfillmentStateSelector(state).returns;
export const fulfillmentReturnSelector = (state: RootState) => fulfillmentStateSelector(state).selectedReturn;
export const fulfillmentSavingSelector = (state: RootState) => fulfillmentStateSelector(state).mutation.pending > 0;
export const fulfillmentErrorSelector = (state: RootState) => fulfillmentStateSelector(state).mutation.error;
