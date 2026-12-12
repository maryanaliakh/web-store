const root = (import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, "");
const API = `${root}/api/admin`;

export type GeneralSettings = {
  id: number;
  store_name: string;
  support_email: string;
  support_phone: string;
  currency: string;
  currency_locked?: boolean;
  timezone: string;
  announcement: string;
  maintenance_mode: boolean;
};

export type ShippingMethod = {
  id: number;
  name: string;
  description: string;
  price: number;
  delivery_time: string;
  is_active: boolean;
};

export type PaymentMethod = {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
  display_order: number;
};

export type ReturnPolicy = {
  id: number;
  title: string;
  description: string;
};

export type SettingsData = {
  general: GeneralSettings;
  shipping: ShippingMethod[];
  payments: PaymentMethod[];
  returns: ReturnPolicy[];
};

async function request<T>(path: string, method = "GET", data?: unknown): Promise<T> {
  const response = await fetch(API + path, {
    method,
    credentials: "include",
    headers: data === undefined ? undefined : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.message ?? `Request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

export const getSettings = () => request<SettingsData>("/settings");
export const saveGeneral = ({ id: _id, currency_locked: _locked, ...data }: GeneralSettings) =>
  request<GeneralSettings>("/settings/general", "PUT", data);
export const saveShipping = (id: number | null, data: Omit<ShippingMethod, "id">) =>
  request<ShippingMethod>(
    id === null ? "/settings/shipping" : `/settings/shipping/${id}`,
    id === null ? "POST" : "PUT",
    data
  );
export const savePayment = (id: number | null, data: Omit<PaymentMethod, "id">) =>
  request<PaymentMethod>(
    id === null ? "/settings/payments" : `/settings/payments/${id}`,
    id === null ? "POST" : "PUT",
    data
  );
export const saveReturn = (id: number | null, data: Omit<ReturnPolicy, "id">) =>
  request<ReturnPolicy>(
    id === null ? "/settings/returns" : `/settings/returns/${id}`,
    id === null ? "POST" : "PUT",
    data
  );
