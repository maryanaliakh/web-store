import type { AppDispatch } from "../store";
import * as api from "../api/settings";
import * as actions from "../store/settings/action";

export const fetchSettingsThunk = () => async (dispatch: AppDispatch) => {
  dispatch(actions.settingsLoadStart());
  try {
    const data = await api.getSettings();
    dispatch(actions.settingsLoadSuccess(data));
  } catch (error) {
    dispatch(actions.settingsError(error instanceof Error ? error.message : "Could not load settings"));
    throw error;
  }
};

export const saveSettingsThunk =
  (kind: "general" | "shipping" | "payments" | "returns", id: number | null, data: any) =>
  async (dispatch: AppDispatch) => {
    dispatch(actions.settingsSaveStart());
    try {
      if (kind === "general") await api.saveGeneral(data);
      if (kind === "shipping") await api.saveShipping(id, data);
      if (kind === "payments") await api.savePayment(id, data);
      if (kind === "returns") await api.saveReturn(id, data);
      dispatch(actions.settingsSaveEnd());
      await dispatch(fetchSettingsThunk());
    } catch (error) {
      dispatch(actions.settingsError(error instanceof Error ? error.message : "Could not save settings"));
      throw error;
    }
  };
