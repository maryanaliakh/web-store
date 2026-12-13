import { API_URL as API_BASE_URL } from "../../../config/api";
import type { DashboardStats } from "../store/dashboard/types.ts";

const API_URL = `${API_BASE_URL}/api/admin`;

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
