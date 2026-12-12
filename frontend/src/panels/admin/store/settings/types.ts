import type { SettingsData } from "../../api/settings";
export type SettingsState = { data: SettingsData | null; loading: boolean; saving: boolean; error: string | null };
export const initialSettingsState: SettingsState = { data: null, loading: false, saving: false, error: null };
export const SETTINGS_LOAD_START = "settings/LOAD_START";
export const SETTINGS_LOAD_SUCCESS = "settings/LOAD_SUCCESS";
export const SETTINGS_SAVE_START = "settings/SAVE_START";
export const SETTINGS_SAVE_END = "settings/SAVE_END";
export const SETTINGS_ERROR = "settings/ERROR";
