import { API_BASE } from "@/constants/api";
import axios from "axios";

// ✅ simple reusable GET All method
export async function getAllProperties() {
  try {
    const response = await axios.get(`${API_BASE}/api/all-properties`);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {
      console.error("API Error:", error.message);
    } else {
      console.error("API Error:", error);
    }
    throw error;
  }
}

// --- Delete News ---
export async function deleteProperties(token: string, id: string) {
  try {
    const { status } = await axios.delete(`${API_BASE}/api/properties/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return status >= 200 && status < 300; // true if success
  } catch (error: any) {
    console.error("Error deleting Properties:", error.message || error);
    return false;
  }
}