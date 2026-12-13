import { API_URL as API_BASE_URL } from "../../../config/api";
import { adminRequest } from "./request";
import type { User } from "../../../types/user.ts";

export async function getCurrentUser(): Promise<User> {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/auth/me`,
    {
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error(`Admin authentication failed: ${response.status}`);
  }

  const result: { user: User } = await response.json();

  return result.user;
}

export async function updateProfile(name: string): Promise<User> {
  const { user } = await adminRequest<{ user: User }>("/auth/profile", "PUT", { name });
  return user;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await adminRequest<{ success: boolean }>("/auth/password", "PUT", { currentPassword, newPassword });
}
