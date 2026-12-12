import type { RootState } from "../store";

export const administratorStateSelector = (state: RootState) => state.administrator;
export const administratorStaffSelector = (state: RootState) => administratorStateSelector(state).staff;
export const administratorAuditSelector = (state: RootState) => administratorStateSelector(state).audit;
export const administratorIntegrationsSelector = (state: RootState) => administratorStateSelector(state).integrations;
export const administratorNotificationsSelector = (state: RootState) => administratorStateSelector(state).notifications;
export const administratorSavingSelector = (state: RootState) => administratorStateSelector(state).mutation.pending > 0;
export const administratorErrorSelector = (state: RootState) => administratorStateSelector(state).mutation.error;
