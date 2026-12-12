import type { AppDispatch } from "../store";
import * as api from "../api/administrator";
import * as actions from "../store/administrator/action";

let sequence = 0;
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export const fetchStaffThunk = () => async (dispatch: AppDispatch) => {
  const key = "all";
  const requestId = ++sequence;
  dispatch(actions.staffActions.start(key, requestId));
  try {
    const data = await api.getStaff();
    dispatch(actions.staffActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.staffActions.failure(key, requestId, message(error)));
  }
};

export const fetchAuditThunk = (page: number) => async (dispatch: AppDispatch) => {
  const key = String(page);
  const requestId = ++sequence;
  dispatch(actions.auditActions.start(key, requestId));
  try {
    const data = await api.getAudit(page);
    dispatch(actions.auditActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.auditActions.failure(key, requestId, message(error)));
  }
};

export const fetchIntegrationsThunk = () => async (dispatch: AppDispatch) => {
  const key = "all";
  const requestId = ++sequence;
  dispatch(actions.integrationsActions.start(key, requestId));
  try {
    const data = await api.getIntegrations();
    dispatch(actions.integrationsActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.integrationsActions.failure(key, requestId, message(error)));
  }
};

export const fetchNotificationsThunk = () => async (dispatch: AppDispatch) => {
  const key = "all";
  const requestId = ++sequence;
  dispatch(actions.notificationsActions.start(key, requestId));
  try {
    const data = await api.getNotifications();
    dispatch(actions.notificationsActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.notificationsActions.failure(key, requestId, message(error)));
  }
};

export const addStaffThunk =
  (...args: Parameters<typeof api.addStaff>) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.saveActions.start());
    try {
      const result = await api.addStaff(...args);
      dispatch(actions.saveActions.end());
      return result;
    } catch (error) {
      dispatch(actions.saveActions.end(message(error)));
      throw error;
    }
  };

export const updateStaffThunk =
  (...args: Parameters<typeof api.updateStaff>) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.saveActions.start());
    try {
      const result = await api.updateStaff(...args);
      dispatch(actions.saveActions.end());
      return result;
    } catch (error) {
      dispatch(actions.saveActions.end(message(error)));
      throw error;
    }
  };

export const updateNotificationsThunk =
  (...args: Parameters<typeof api.updateNotifications>) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.saveActions.start());
    try {
      const result = await api.updateNotifications(...args);
      dispatch(actions.saveActions.end());
      return result;
    } catch (error) {
      dispatch(actions.saveActions.end(message(error)));
      throw error;
    }
  };
