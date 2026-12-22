import AsyncStorage from "@react-native-async-storage/async-storage";

import { API_BASE } from "@/constants/api";

export async function loginAPI(email: any, password: any) {
  const response = await fetch(`${API_BASE}/api/login`, {
    method: "POST",
    headers: { "content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error("Login failed");
  }
  const data = await response.json();
  return data;
}

export async function getProfile() {
  const token = await AsyncStorage.getItem("userToken");
  const response = await fetch(`${API_BASE}/api/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error("Unauthorized");
  }

  return await response.json();
}
