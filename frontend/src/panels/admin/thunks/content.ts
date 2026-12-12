import type { AppDispatch } from "../store";
import * as api from "../api/content";
import * as actions from "../store/content/action";

let sequence = 0;
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export const fetchContentThunk = () => async (dispatch: AppDispatch) => {
  const key = "all";
  const requestId = ++sequence;
  dispatch(actions.itemsActions.start(key, requestId));
  try {
    const data = await api.getContent();
    dispatch(actions.itemsActions.success(key, requestId, data));
  } catch (error) {
    dispatch(actions.itemsActions.failure(key, requestId, message(error)));
  }
};

export const saveContentThunk =
  (...args: Parameters<typeof api.saveContent>) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.saveActions.start());
    try {
      const result = await api.saveContent(...args);
      dispatch(actions.saveActions.end());
      return result;
    } catch (error) {
      dispatch(actions.saveActions.end(message(error)));
      throw error;
    }
  };

export const uploadContentImageThunk =
  (...args: Parameters<typeof api.uploadContentImage>) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.saveActions.start());
    try {
      const result = await api.uploadContentImage(...args);
      dispatch(actions.saveActions.end());
      return result;
    } catch (error) {
      dispatch(actions.saveActions.end(message(error)));
      throw error;
    }
  };

export const deleteContentThunk =
  (...args: Parameters<typeof api.deleteContent>) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.saveActions.start());
    try {
      const result = await api.deleteContent(...args);
      dispatch(actions.saveActions.end());
      return result;
    } catch (error) {
      dispatch(actions.saveActions.end(message(error)));
      throw error;
    }
  };
