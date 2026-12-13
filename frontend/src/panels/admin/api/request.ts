import { API_URL as API_BASE_URL } from "../../../config/api";
const root = API_BASE_URL;
export async function adminRequest<T>(path: string, method = "GET", data?: unknown): Promise<T> {
  const form = data instanceof FormData;
  const res = await fetch(`${root}/api/admin${path}`, {
    method,
    credentials: "include",
    headers: data === undefined || form ? {} : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : form ? data : JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message ?? `HTTP ${res.status}`);
  }
  return res.json();
}
