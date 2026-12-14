import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { API_BASE } from "@/constants/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { date } from "yup";

const { width } = Dimensions.get("window");

interface Offer {
  id: string;
  title: string;
  type: string;
  description?: string;
  image?: string;
  city: string;
  date: string;
  time: string;
  link?: string;

}

// // ✅ delete offer API
// async function deleteOffer(token: string, id: string) {
//   try {
//     await axios.delete(`${API_BASE}/api/offers/${id}`, {
//       headers: { Authorization: `Bearer ${token}` },
//     });
//     return true;
//   } catch (error) {
//     console.error("Delete Offer Error:", error);
//     return false;
//   }
// }

const OfferScreen: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(null);

  async function deleteEvent(token: string, id: string) {
    try {
      await axios.delete(`${API_BASE}/api/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return true;
    } catch (error) {
      console.error("Delete Offer Error:", error);
      return false;
    }
  }

  // ✅ Load token
  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const storedToken = await AsyncStorage.getItem("userToken");
        if (storedToken) {
          setToken(storedToken);
        } else {
          console.warn("No user token found in storage");
        }
      } catch (err) {
        console.error("Error loading token:", err);
      }
    };
    loadUserInfo();
  }, []);
  // ✅ Fetch offers
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/events`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            `Failed to fetch offers: ${response.status} - ${JSON.stringify(errorData)}`
          );
        }

        const data = await response.json();

        const offersArray = Array.isArray(data)
          ? data
          : Array.isArray(data.data)
            ? data.data
            : [];

        const formattedOffers: Offer[] = offersArray.map(
          (item: any, index: number) => ({
            id: item.id?.toString() || index.toString(),
            title: item.title || "No Name",
            type: item.type || "inactive",
            city: item.city || "No Address",
            description: item.description || "",
            image: item.image || null,
            link: item.link || null,
            full_link: item.full_link || null,
            date: item.date || date,
            time: item.time || "00:00",
          })
        );

        setOffers(formattedOffers);
      } catch (error) {
        console.error("Error fetching offers:", error);
        setOffers([]);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchEvent();
  }, [token]);

  // ✅ Delete Offer
  const handleDelete = async (id: string) => {
    if (!token) {
      Alert.alert("Error", "You must be logged in to delete offers.");
      return;
    }

    const success = await deleteEvent(token, id);

    if (success) {
      setOffers((prev) => prev.filter((o) => o.id !== id));
      Alert.alert("Deleted", "Offer deleted successfully.");
    } else {
      Alert.alert("Error", "Failed to delete offer. Try again.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Added Events</Text>
        <View style={{ width: 22 }} />
      </View>


      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        {
          loading ? (
            <ActivityIndicator
              size="large"
              color="#00BFFF"
              style={{ marginTop: 20 }}
            />
          ) :
            offers.length > 0 ?
              <FlatList
                data={offers}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16 }}
                renderItem={({ item, index }) => (
                  <View
                    style={[
                      styles.card,
                    ]}
                  >
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item?.title || "Untitled"}
                    </Text>

                    <View style={styles.iconsRow}>
                      {/* <Ionicons name="eye-outline" size={18} color="#555" />
                <Text style={styles.viewCount}>
                  {item.views < 10 ? `0${item.views}` : item.views}
                </Text> */}

                      <TouchableOpacity
                        style={{ marginLeft: 10 }}
                        onPress={() =>
                          router.push({
                            pathname: "/createEvents",
                            params: { item: JSON.stringify(item) },
                          })
                        }
                      >
                        <Ionicons name="create-outline" size={22} color="#00BFFF" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{ marginLeft: 10 }}
                        onPress={() => handleDelete(item?.id)}
                      >
                        <Ionicons name="trash-outline" size={22} color="red" />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              /> : <Text style={{color: "#555"}}>No items have been added!</Text>
        }
      </View>


    </SafeAreaView>
  );
};

export default OfferScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FCFF" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#ddd",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },
  card: {
    width: width - 32,
    backgroundColor: "#F5F8FA",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: { flex: 1, fontSize: 14, fontWeight: "500", color: "#333" },
  iconsRow: { flexDirection: "row", alignItems: "center", marginLeft: 10 },
  viewCount: { fontSize: 13, fontWeight: "500", marginLeft: 4, color: "#444" },
});
