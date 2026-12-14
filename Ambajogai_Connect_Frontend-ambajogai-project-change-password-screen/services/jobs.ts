import { API_BASE } from "@/constants/api";
import axios from "axios";

// ✅ simple reusable GET All method
export async function getAllJobs() {
  try {
    const response = await axios.get(`${API_BASE}/api/all-jobs`);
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

// Create Jobs Method
export async function createOffer(offerData: Record<string, any>, token: any) {
  try {
    const response = await axios.post(`${API_BASE}/api/offers`, offerData, token);
    return response.data;
  } catch (error) {
    if (error instanceof Error) {``
      console.error("API Error:", error.message);
    } else {
      console.error("API Error:", error);
    }
    throw error;
  }
}
//User Created Jobs
export async function userCreateOffer(offerData: Record<string, any>) {
  try {
    const response = await axios.get(`${API_BASE}/api/offers`,);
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

// ✅ delete jobs API
export async function deleteJobs(token: string, id: string) {
  try {
    const { status } = await axios.delete(`${API_BASE}/api/jobs/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return status >= 200 && status < 300; // true if success
  } catch (error: any) {
    console.error("Error deleting Jobs:", error.message || error);
    return false;
  }
}