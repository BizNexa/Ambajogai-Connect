import axios from "axios";
import { API_BASE } from "@/constants/api";
import { NewsDetailResponse } from "@/types";
// --- Fetch all news ---
export async function fetchNews(token: string) {
  try {
    const { data } = await axios.get(`${API_BASE}/api/all-news`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data || [];
  } catch (error: any) {
    console.error("Error fetching news:", error.message || error);
    return [];
  }
}

export async function getNewsDetail(id: string) {
  try {
    const response = await fetch(`${API_BASE}/api/news/${id}/edit`);
    const data = await response.json();
    return data.data as NewsDetailResponse;
  }catch(e) {
    console.log(e);
  }
}

// --- Edit News ---
export async function editNews(payload: FormData | Record<string, any>, token: string, id: number) {
  try {
    const response = await axios.put(`${API_BASE}/api/news/${id}/edit`, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error("Edit News API Error:", error.response?.data || error.message);
    throw error;
  }
}

// --- Update News ---
export async function updateNews(token: string, id: number, payload: any) {
  try {
    const { data } = await axios.put(`${API_BASE}/api/news/${id}`, payload, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return data;
  } catch (error: any) {
    console.error("Error updating news:", error.message || error);
    return null;
  }
}

// --- Delete News ---
export async function deleteNews(token: string, id: string) {
  try {
    const { status } = await axios.delete(`${API_BASE}/api/news/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return status >= 200 && status < 300; // true if success
  } catch (error: any) {
    console.error("Error deleting news:", error.message || error);
    return false;
  }
}
