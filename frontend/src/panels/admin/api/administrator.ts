import { adminRequest } from "./request";
export type Staff = { id: number; name: string; email: string; permission: string; enabled: boolean };
export type Audit = {
  id: number;
  name: string | null;
  admin_id: number;
  method: string;
  path: string;
  status: number;
  created_at: string;
};
export type Notifications = { order_confirmation: boolean; status_notification: boolean };
export const getStaff = () => adminRequest<Staff[]>("/administrators");
export type Integrations = Record<string, boolean>;
export const getAudit = (page: number) => adminRequest<Audit[]>(`/administrators/audit?page=${page}`);
export const getIntegrations = () => adminRequest<Integrations>("/administrators/integrations");
export const getNotifications = () => adminRequest<Notifications>("/administrators/notifications");
export const addStaff = (data: { name: string; email: string; password: string; permission: string }) =>
  adminRequest("/administrators", "POST", data);
export const updateStaff = (id: number, data: { permission: string; enabled: boolean }) =>
  adminRequest(`/administrators/${id}`, "PATCH", data);
export const updateNotifications = (data: Notifications) => adminRequest("/administrators/notifications", "PUT", data);
