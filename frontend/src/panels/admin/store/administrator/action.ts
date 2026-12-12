import type { Audit, Integrations, Notifications, Staff } from "../../api/administrator";
import { resourceActions, mutationActions } from "../resource";

export const staffActions = resourceActions<Staff[]>("administrator/staff");
export const auditActions = resourceActions<Audit[]>("administrator/audit");
export const integrationsActions = resourceActions<Integrations | null>("administrator/integrations");
export const notificationsActions = resourceActions<Notifications | null>("administrator/notifications");
export const saveActions = mutationActions("administrator");
