import { API_BASE } from "@/constants/api";

export async function registerAPI(name: string, email: string, password: string) {
  const response = await fetch(`${API_BASE}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error("Registration failed");
  }

  return await response.json();
}

