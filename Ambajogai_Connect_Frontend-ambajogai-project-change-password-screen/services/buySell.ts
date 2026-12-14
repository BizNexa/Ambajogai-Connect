import { API_BASE } from "@/constants/api";
import axios from "axios";

// ✅ simple reusable GET All method
export async function getAllBuySell() {
  try {
    const response = await axios.get(`${API_BASE}/api/all-buy-sell`);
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