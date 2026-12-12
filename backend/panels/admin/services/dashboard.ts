import { getDashboardStats as getDashboardStatsQuery } from "../queries/dashboard";

export async function getDashboardStats() {
  return getDashboardStatsQuery();
}
