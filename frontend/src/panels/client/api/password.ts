import { API_URL as API_BASE_URL } from "../../../config/api";
export async function forgotPassword(email: string) {
  const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ email }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Password reset request failed");
  }

  return result;
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const response = await fetch(`${API_BASE_URL}/api/user/change-password`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Password change failed");
  }

  return result;
}
