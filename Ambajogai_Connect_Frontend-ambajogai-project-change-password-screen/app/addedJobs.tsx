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
import { deleteJobs } from "@/services/jobs";

const { width } = Dimensions.get("window");

interface Jobs {
  id: string;
  job_type: string;
  job_description: string;
  image: string;
  job_designation: string;
  job_contact_no: string;
  category: string;
  job_address: string;
}

const NewsScreen: React.FC = () => {
  const [jobs, setJobs] = useState<Jobs[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [token, setToken] = useState<any>(null);

  // ✅ Load token/user info from AsyncStorage
  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const token = await AsyncStorage.getItem("userToken");
        if (token) {
          setToken(token);
        } else {
          console.warn("No user info found in storage");
        }
      } catch (err) {
        console.error("Error loading user info:", err);
      }
    };
    loadUserInfo();
  }, []);

  // ✅ Fetch news only if token is available
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/jobs`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            `Failed to fetch news: ${response.status} - ${JSON.stringify(errorData)}`
          );
        }

        const data = await response.json();
        const newsArray = Array.isArray(data)
          ? data
          : Array.isArray(data.data)
            ? data.data
            : [];

        const formattedJobs: Jobs[] = newsArray.map(
          (item: any) => ({
            id: item.id,
            job_type: item.job_type || "Untitled",
            job_description: item.job_description || "",
            images: item.image || "No Image",
            job_designation: item.job_designation || "No Designation",
            job_contact_no: item.job_contact_no || "No Contact",
            category: item.category || "No Category",
            job_address: item.job_address || "No Address",
            salary: item.salary || "Not Specified",
          })
        );
        setJobs(formattedJobs);
      } catch (error) {
        console.error("Error fetching news:", error);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchJobs();
  }, [token]);

  // ✅ Delete news
  const handleDelete = async (id: string) => {
    if (!token) {
      Alert.alert("Error", "You must be logged in to delete news.");
      return;
    }

    const success = await deleteJobs(token, id);

    if (success) {
      setJobs((prev) => prev.filter((n) => n.id !== id));
      Alert.alert("Deleted", "Job deleted successfully.");
    } else {
      Alert.alert("Error", "Failed to delete job. Try again.");
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Added Jobs</Text>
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
            jobs.length > 0 ?
              <FlatList
                data={jobs}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16 }}
                renderItem={({ item, index }) => (
                  <View
                    style={[
                      styles.card,
                    ]}
                  >
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.job_designation || "Untitled Job"}
                    </Text>

                    <View style={styles.iconsRow}>
                      <TouchableOpacity
                        style={{ marginLeft: 10 }}
                        onPress={() =>
                          router.push({
                            pathname: "/createJobs",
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

export default NewsScreen;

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
