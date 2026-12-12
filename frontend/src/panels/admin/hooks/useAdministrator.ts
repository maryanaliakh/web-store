import { useMemo } from "react";
import { useAdminResource } from "./useAdminResource";
import * as selectors from "../selectors/administrator";
import * as thunk from "../thunks/administrator";
import { initialAdministratorState } from "../store/administrator/types";

export function useStaff() {
  const load = useMemo(() => thunk.fetchStaffThunk(), []);
  return useAdminResource("all", initialAdministratorState.staff.data, selectors.administratorStaffSelector, load);
}

export function useAudit(page: number) {
  const load = useMemo(() => thunk.fetchAuditThunk(page), [page]);
  return useAdminResource(
    String(page),
    initialAdministratorState.audit.data,
    selectors.administratorAuditSelector,
    load
  );
}

export function useIntegrations() {
  const load = useMemo(() => thunk.fetchIntegrationsThunk(), []);
  return useAdminResource(
    "all",
    initialAdministratorState.integrations.data,
    selectors.administratorIntegrationsSelector,
    load
  );
}

export function useNotifications() {
  const load = useMemo(() => thunk.fetchNotificationsThunk(), []);
  return useAdminResource(
    "all",
    initialAdministratorState.notifications.data,
    selectors.administratorNotificationsSelector,
    load
  );
}
