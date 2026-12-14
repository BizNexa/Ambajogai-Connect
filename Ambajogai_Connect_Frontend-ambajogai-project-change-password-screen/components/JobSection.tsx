import { API_BASE } from "@/constants/api";
import { getAllJobs } from "@/services/jobs";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";

const { width } = Dimensions.get("window");

// Card type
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

const CARD_WIDTH = width * 0.95; // Card takes 85% of screen width
const CARD_SPACING = width * 0.05; // Horizontal spacing

const CardSlider = () => {
  const [jobs, setJobs] = useState<Jobs[]>([]);
  const flatListRef = useRef<FlatList<Jobs>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Fetch jobs
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getAllJobs();
        let normalized: Jobs[] = [];

        if (Array.isArray(res)) {
          normalized = res.map((item: any) => ({
            id: item.id ?? "",
            job_type: item.job_type ?? "",
            job_description: item.job_description ?? "",
            job_designation: item.job_designation ?? "",
            job_contact_no: item.job_contact_no ?? "",
            job_address: item.job_address ?? "",
            created_at: item.created_at ?? "",
            image: item.image ?? [],
            category: item.category ?? "",
            salary: item.salary ?? "",
          }));
        } else if (res && Array.isArray(res.data)) {
          normalized = res.data.map((item: any) => ({
            id: item.id ?? "",
            job_type: item.job_type ?? "",
            job_description: item.job_description ?? "",
            job_designation: item.job_designation ?? "",
            job_contact_no: item.job_contact_no ?? "",
            job_address: item.job_address ?? "",
            created_at: item.created_at ?? "",
            image: item.image ?? "",
            category: item.category ?? "",
            salary: item.salary ?? "",
          }));
        } else {
          console.error("Unexpected API response format:", res);
        }

        setJobs(normalized);
      } catch (err) {
        console.error("Fetch error:", err);
        setJobs([]);
      }
    }
    fetchData();
  }, []);

  // Auto slider
  useEffect(() => {
    if (jobs.length === 0) return;

    const timer = setInterval(() => {
      const nextIndex = (currentIndex + 1) % jobs.length;
      setCurrentIndex(nextIndex);
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [currentIndex, jobs]);

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / CARD_WIDTH);
    setCurrentIndex(index);
  };

  return (
    <View style={styles.wrapper}>
      {/* Header */}
      <View style={styles.flex}>
        <Text style={styles.heading}>Trending Jobs</Text>
        <Pressable onPress={() => router.push("/jobs")}>
          <Text style={styles.linkButton}>See all</Text>
        </Pressable>
      </View>

      {/* Job Cards */}
      <FlatList
        ref={flatListRef}
        data={jobs}
        horizontal
        pagingEnabled
        snapToInterval={CARD_WIDTH + CARD_SPACING} // Snap scrolling
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id ?? Math.random().toString()}
        onMomentumScrollEnd={onScrollEnd}
        contentContainerStyle={{ paddingHorizontal: CARD_SPACING / 2 }}
        renderItem={({ item }) => (
          <Pressable
            style={[
              styles.jobCard,
              { width: CARD_WIDTH, marginHorizontal: CARD_SPACING / 2 },
            ]}
            onPress={() => router.push(`/jobs`)}
          >
            <View style={styles.jobHeader}>
              {item.image && item.image.length > 0 ? (
                <Image
                  source={{ uri: `${API_BASE}/${item.image[0]?.images}` }}
                  style={styles.offerImage}
                  resizeMode="cover"
                />
              ) : (
                <Image
                  source={require('../assets/images/no-image.svg')}
                  style={styles.offerImage}
                  contentFit="cover"
                />
              )}
              <View style={{ flex: 1 }}>
                {/* <Text style={styles.jobTitle}>{item.job_type}</Text> */}
                <Text style={styles.jobCompany}>{item.job_designation}</Text>
              </View>
            </View>

            <View style={styles.dashedDivider} />

            {/* <Text style={styles.salaryText}>
              {item.salary || "N/A"}{" "}
              <Text style={{ color: "#1DA1F2" }}>/ month</Text>
            <View style={styles.jobHeader}>
              {item.image.images && item.image.length > 0 ? (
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
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
};

export default CardSlider;

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#fff",
    marginTop: 16,
    paddingBottom: 16,
  },
  flex: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    paddingHorizontal: width * 0.06,
  },
  heading: {
    paddingVertical: 10,
    fontSize: width * 0.05,
    fontWeight: "700",
    marginBottom: 20,
  },
  linkButton: { color: "#A9A9A9", fontSize: width * 0.04, marginTop: 14 },
  jobCard: {
    backgroundColor: "#F5F9FE",
    borderRadius: 12,
    padding: width * 0.04,
  },
  jobHeader: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  jobLogo: {
    width: width * 0.3,
    height: width * 0.3,
    borderRadius: 8,
    marginRight: 12,
  },
  jobTitle: { fontSize: width * 0.045, fontWeight: "700", color: "#000" },
  jobCompany: { fontSize: width * 0.045, color: "#000", textAlign: "center", fontWeight: "bold" },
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
  jobFooter: { flexDirection: "row", justifyContent: "space-between" },
  jobFooterItem: { flexDirection: "row", alignItems: "center" },
  icon: { fontSize: width * 0.06, marginRight: 6, marginBottom: 4 },
  footerText: { fontSize: width * 0.035, color: "#555" },
  mapPin: {
    width: width * 0.05,
    height: width * 0.05,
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
});
