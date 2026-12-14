import { API_BASE } from "@/constants/api";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// helper to get auth header
async function getAuthHeaders() {
  const token = await AsyncStorage.getItem("token");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

// ✅ Get all events
export async function getAllEvents() {
  try {
    const response = await axios.get(`${API_BASE}/api/all-events`, {
      headers: await getAuthHeaders(),
    });
  return response.data;
  } catch (error: any) {
    console.error("API Error:", error.response?.data || error.message);
    throw error;
  }
}

// ✅ Update event
export async function updateEvent(id: string | number, eventData: Record<string, any>) {
  try {
    const response = await axios.patch(
      `${API_BASE}/api/events/${id}`,
      eventData,
      { headers: await getAuthHeaders() }
    );
    return response.data;
  } catch (error: any) {
    console.error("API Error:", error.response?.data || error.message);
    throw error;
  }
}

// ✅ Events created by user
export async function getEventsCreatedByUsers() {
  try {
    const response = await axios.get(`${API_BASE}/api/events`, {
      headers: await getAuthHeaders(),
    });
    return response.data;
  } catch (error: any) {
    console.error("API Error:", error.response?.data || error.message);
    throw error;
  }
}
