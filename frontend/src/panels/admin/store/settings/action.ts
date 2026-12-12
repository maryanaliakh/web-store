import type { SettingsData } from "../../api/settings";
import {
  SETTINGS_LOAD_START,
  SETTINGS_LOAD_SUCCESS,
  SETTINGS_SAVE_START,
  SETTINGS_SAVE_END,
  SETTINGS_ERROR,
} from "./types";
export const settingsLoadStart = () => ({ type: SETTINGS_LOAD_START }) as const;
export const settingsLoadSuccess = (data: SettingsData) => ({ type: SETTINGS_LOAD_SUCCESS, payload: data }) as const;
export const settingsSaveStart = () => ({ type: SETTINGS_SAVE_START }) as const;
export const settingsSaveEnd = () => ({ type: SETTINGS_SAVE_END }) as const;
export const settingsError = (message: string) => ({ type: SETTINGS_ERROR, payload: message }) as const;
export type SettingsAction =
  | ReturnType<typeof settingsLoadStart>
  | ReturnType<typeof settingsLoadSuccess>
  | ReturnType<typeof settingsSaveStart>
  | ReturnType<typeof settingsSaveEnd>
  | ReturnType<typeof settingsError>;
