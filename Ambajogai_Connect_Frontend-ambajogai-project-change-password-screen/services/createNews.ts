import axios from "axios";
import { API_BASE } from "@/constants/api";
// ✅ Create a news item
export async function createNews(payload: FormData | Record<string, any>, token: string) {
  try {
    const response = await axios.post(`${API_BASE}/api/news`, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error("Create News API Error:", error.response?.data || error.message);
    throw error;
  }
}

// ✅ Fetch all tags
export async function fetchTags(token: string) {
  try {
    const response = await axios.get(`${API_BASE}/api/tags`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error("API Error:", error.response?.data || error.message);
    throw error;
  }
}
