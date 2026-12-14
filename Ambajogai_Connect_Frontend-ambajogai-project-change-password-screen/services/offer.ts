import { API_BASE } from "@/constants/api";
import axios from "axios";

// ✅ simple reusable GET All method
export async function getAllOffers() {
  try {
    const response = await axios.get(`${API_BASE}/api/all-offers`);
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

// Create Offer Method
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
//User Created Offers
export async function userCreateOffer(offerData: Record<string, any>) {
  try {
    const response = await axios.get(`${API_BASE}/api/offers`);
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