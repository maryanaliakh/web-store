import type { RootState } from "../store";

export const contentStateSelector = (state: RootState) => state.content;
export const contentContentSelector = (state: RootState) => contentStateSelector(state).items;
export const contentSavingSelector = (state: RootState) => contentStateSelector(state).mutation.pending > 0;
export const contentErrorSelector = (state: RootState) => contentStateSelector(state).mutation.error;
