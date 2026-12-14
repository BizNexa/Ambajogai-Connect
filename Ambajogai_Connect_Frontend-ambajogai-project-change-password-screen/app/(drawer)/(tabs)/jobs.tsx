// JobsScreen.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useSegments } from "expo-router";
import { getAllJobs } from "@/services/jobs";
import { API_BASE } from "@/constants/api";

const { width } = Dimensions.get("window");
interface Jobs {
  id?: string;
  job_type: string;
  job_description: string;
  job_designation: string;
  job_contact_no: string;
  job_address: string;
  created_at: string;
  image: string[];
  category: string;
  salary: string;
}

const JobsScreen: React.FC = () => {
  const [searchValue, setSearchValue] = useState("");
  const [jobs, setJobs] = useState<Jobs[]>([]);
  const [loading, setLoading] = useState(true);
  const segments = useSegments();

  const handleClick = (item: Jobs) => {
    router.push({
      pathname: "/jobsDetails",
      params: {
        jobs: JSON.stringify(item),
        image: JSON.stringify(item.image),
      }, // Must stringify objects
    });
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getAllJobs();
        if (Array.isArray(res)) {
          setJobs(res);
        } else if (res && Array.isArray(res.data)) {
          setJobs(res.data);
        } else {
          console.error("Unexpected API response format:", res);
          setJobs([]); // fallback to empty array
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setJobs([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [segments]);
  // useEffect(() => {
  //   getAllJobs();
  // }, [segments]);

  const filteredJobs = useMemo(() => {
    if (!searchValue.trim()) return jobs;

    const lowerSearch = searchValue.toLowerCase();
    return jobs.filter((job) => {
      const designationMatch = job.job_designation?.toLowerCase().includes(lowerSearch)
      const contactMatch = job.job_contact_no?.toLowerCase().includes(lowerSearch)
      const addressMatch = job.job_address?.toLowerCase().includes(lowerSearch)

      return designationMatch || contactMatch || addressMatch;
    })
  }, [searchValue, jobs])

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#1DA1F2" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons
            name="chevron-back"
            size={22}
            color="#000"
            onPress={() => router.back()}
          />
          <Text style={styles.headerTitle}>Jobs</Text>
        </View>

        {/* Search Field */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#555" style={styles.icon} />
          <TextInput
            style={styles.input}
            placeholder="Search designation, contact no, address"
            placeholderTextColor="#888"
            value={searchValue}
            onChangeText={setSearchValue}
          />
      </View>

        {/* Job Cards */}
        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>

          {filteredJobs.length > 0 ? (
            filteredJobs.map((item, index) => (
              <View style={styles.jobCard} key={item.id || index}>
                <TouchableOpacity onPress={() => handleClick(item)}>
                  <View style={styles.jobHeader}>
                    {item.image && item.image.length > 0 ? (
                      <Image
                        source={{ uri: `${API_BASE}/${item.image[0]?.images}` }}
                        style={styles.offerImage}
                        contentFit="cover"
                      />
                    ) : (
                      <Image
                        source={require('../../../assets/images/no-image.svg')}
                        style={styles.offerImage}
                        contentFit="cover"
                      />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.jobCompany}>{item.job_designation}</Text>
                    </View>
                  </View>

                  <View style={styles.dashedDivider} />

                  {/* <Text style={styles.salaryText}>
                  {item.salary || "00"} <Text style={{ color: "#1DA1F2" }}>/ month</Text>
                </Text> */}

                  <View style={styles.jobFooter}>
                    <View style={styles.jobFooterItem}>
                      <Image
                        source={require("assets/icons/map-pin.png")}
                        style={styles.mapPin}
                      />
                      <Text style={styles.footerText}>{item.job_address}</Text>
                    </View>
                    <View style={styles.jobFooterItem}>
                      <Text style={styles.footerText}>
                        {item.created_at
                          ? new Date(item.created_at).toISOString().slice(0, 10).replace(/-/g, "/")
                          : ""}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            ))

          ) : (
            <Text style={{ textAlign: "center", marginTop: 20, color: "#555" }}>
              No jobs found
            </Text>
          )}
        </ScrollView>

      </View>
    </SafeAreaView>
  );  
};

export default JobsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  searchBar: {
    flexDirection: "row",
    backgroundColor: "#f9f9f9",
    borderRadius: 10,
    paddingHorizontal: 10,
    margin: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#eee",
    marginTop: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
  },
  searchBox: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: "#fff",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f7f7f7",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
    height: 45,
  },
  input: {
    flex: 1,
    marginLeft: 6,
    fontSize: 14,
    color: "#000",
  },
  searchButton: {
    backgroundColor: "#2ABAFF",
    height: 45,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  searchButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginTop: 1,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  searchSmall: {
    flexDirection: "row",
    backgroundColor: "#f7f7f7",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: "center",
    gap: 10,
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 12,
    padding: 15,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  company: {
    fontSize: 13,
    color: "#666",
  },
  salary: {
    color: "#2e8cff",
    fontWeight: "600",
    marginTop: 10,
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 4,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
    paddingVertical: 8,
  },
  navItem: {
    alignItems: "center",
  },
  navText: {
    fontSize: 12,
    marginTop: 2,
    color: "#000",
  },

  heading: {
    paddingVertical: 10,
    fontSize: width * 0.05,
    fontWeight: "700",
  },
  flex: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    paddingHorizontal: width * 0.04,
  },
  linkButton: {
    color: "#A9A9A9",
    fontSize: width * 0.04,
    fontWeight: "600",
    marginTop: 14,
  },
  jobCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: width * 0.04,
    // marginHorizontal: width * 0.05,
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    width: "93%",
    alignSelf: "center",
  },
  jobHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  jobLogo: {
    width: width * 0.2,
    height: width * 0.16,
    borderRadius: 8,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: width * 0.04,
    fontWeight: "700",
    color: "#000",
  },
  jobCompany: {
    fontSize: width * 0.05,
    color: "#000",
    textAlign: "center",
    fontWeight: "bold",
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderStyle: "dashed",
    borderColor: "#ccc",
    marginBottom: 12,
  },
  salaryText: {
    fontSize: width * 0.045,
    fontWeight: "700",
    color: "#1DA1F2",
    marginBottom: 12,
  },
  jobFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  jobFooterItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    fontSize: width * 0.045,
    marginRight: 6,
  },
  footerText: {
    fontSize: width * 0.035,
    color: "#555",
  },
  mapPin: {
    width: width * 0.04,
    height: width * 0.04,
    marginRight: 6,
    resizeMode: "contain",
  },
  offerImage: {
    width: width * 0.3,
    height: width * 0.3,
    borderRadius: 8,
  },
  noImage: {
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },

});
