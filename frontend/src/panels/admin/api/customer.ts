export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  created_at: string | null;
  newsletter_consent: boolean;
  orders_count: number;
  total_spent: number;
  is_blocked: boolean;
  blocked_at: string | null;
}

export interface CustomerOrder {
  id: number;
  status: string;
  created_at: string | null;
  total: string | number;
  payments: { status: string }[];
}

export interface CustomerAddress {
  id: number;
  name: string;
  phone: string;
  country: string;
  city: string;
  postal_code: string;
  street: string;
  building: string;
  apartment: string | null;
  is_default: boolean;
}

export interface CustomerDetails extends Customer {
  role: string | null;
  blocked_reason: string | null;
  addresses: CustomerAddress[];
  orders: CustomerOrder[];
}

export interface CustomerList {
  data: Customer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const API = `${(import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, "")}/api/admin`;

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API}${path}`, { credentials: "include", signal });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export interface CustomerFilters {
  q: string;
  status: "all" | "active" | "blocked";
  orders: "all" | "with" | "without";
  spent: "all" | "0-500" | "500-2000" | "2000+";
  joined: "all" | "7" | "30" | "90";
  sort: "newest" | "oldest" | "spent_desc" | "spent_asc" | "orders_desc" | "name_asc" | "name_desc";
  newsletter: "all" | "yes" | "no";
  activity: "all" | "recent30" | "recent90" | "inactive90";
  page: number;
  limit: number;
}

export const defaultCustomerFilters: CustomerFilters = {
  q: "",
  status: "all",
  orders: "all",
  spent: "all",
  joined: "all",
  sort: "newest",
  newsletter: "all",
  activity: "all",
  page: 1,
  limit: 20,
};

function searchParams(filters: CustomerFilters) {
  return new URLSearchParams({
    ...Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, String(value)])),
    limit: String(filters.limit),
  });
}

export function getCustomers(filters: CustomerFilters, signal?: AbortSignal) {
  return request<CustomerList>(`/customers?${searchParams(filters)}`, signal);
}

export async function exportCustomers(filters: CustomerFilters): Promise<{ blob: Blob; truncated: boolean }> {
  const response = await fetch(`${API}/customers/export?${searchParams(filters)}`, {
    credentials: "include",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `Export failed (${response.status})`);
  }

  return {
    blob: await response.blob(),
    truncated: response.headers.get("X-Export-Truncated") === "true",
  };
}

export function getCustomer(id: number, signal?: AbortSignal) {
  return request<CustomerDetails>(`/customers/${id}`, signal);
}

export function setCustomerBlocked(id: number, blocked: boolean, reason?: string) {
  return fetch(`${API}/customers/${id}/block`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ blocked, reason: reason ?? null }),
  }).then(async (response) => {
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      throw new Error(body?.message ?? `Request failed (${response.status})`);
    }
    return response.json() as Promise<CustomerDetails>;
  });
}
