const root = (import.meta.env.VITE_API_URL ?? "http://localhost:3000").replace(/\/$/, "");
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
