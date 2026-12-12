import type { DashboardStats } from "../store/dashboard/types.ts";

const API_URL = "http://localhost:3000/api/admin";

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await fetch(`${API_URL}/dashboard`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to load dashboard");
  }

  return response.json();
}
