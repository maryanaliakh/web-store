import type { SettingsState } from "./types";
import type { SettingsAction } from "./action";
import {
  initialSettingsState,
  SETTINGS_LOAD_START,
  SETTINGS_LOAD_SUCCESS,
  SETTINGS_SAVE_START,
  SETTINGS_SAVE_END,
  SETTINGS_ERROR,
} from "./types";
export function settingsReducer(state: SettingsState = initialSettingsState, action: SettingsAction): SettingsState {
  switch (action.type) {
    case SETTINGS_LOAD_START:
      return { ...state, loading: true, error: null };
    case SETTINGS_LOAD_SUCCESS:
      return { ...state, loading: false, data: action.payload };
    case SETTINGS_SAVE_START:
      return { ...state, saving: true, error: null };
    case SETTINGS_SAVE_END:
      return { ...state, saving: false };
    case SETTINGS_ERROR:
      return { ...state, loading: false, saving: false, error: action.payload };
    default:
      return state;
  }
}
