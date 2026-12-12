export interface GeneralSettingsInput {
  store_name: string;
  support_email: string;
  support_phone: string;
  currency: string;
  timezone: "Europe/Warsaw";
  announcement: string;
  maintenance_mode: boolean;
}

export interface GeneralSettings extends GeneralSettingsInput {
  id: number;
  currency_locked?: boolean;
}

export interface ShippingInput {
  name: string;
  description: string;
  price: number;
  delivery_time: string;
  is_active: boolean;
}

export interface PaymentInput {
  name: string;
  description: string;
  is_active: boolean;
  display_order: number;
}

export interface ReturnPolicyInput {
  title: string;
  description: string;
}
