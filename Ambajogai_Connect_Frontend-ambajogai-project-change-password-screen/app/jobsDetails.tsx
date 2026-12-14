// JobDetailScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import { API_BASE } from "@/constants/api";
import ImageViewing from "react-native-image-viewing";

const { width } = Dimensions.get("window");

const JobDetailScreen: React.FC = () => {
  const params = useLocalSearchParams();
  const [isVisible, setIsVisible] = useState(false);
  let image = JSON.parse(params.image as string);

  // ✅ Parse image array properly

  const imageUrls = image.map((img: { images: string }) => ({
    uri: `${API_BASE}/${img.images}`,
  }));

  // Parse the jobs object
  const jobs = params?.jobs ? JSON.parse(params.jobs as string) : null;

  const [currentIndex, setCurrentIndex] = useState(0);

  // Next image function
  const nextImage = () => {
    if (currentIndex < image.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  // Previous image function
  const prevImage = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };
  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons
            name="arrow-back"
            size={24}
            color="black"
            onPress={() => router.back()}
          />
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flex: 1 }}
        >
          {/* Job Card */}
          <View style={styles.card}>
            {/* Image with overlay and navigation */}
            <View style={styles.imageContainer}>
              {image.length > 0 ? (
                <TouchableOpacity onPress={() => setIsVisible(true)}>
                  <Image
                    source={{ uri: `${API_BASE}/${image[currentIndex].images}` }}
                    style={styles.mainImage}
                  />
                </TouchableOpacity>
              ) : (
                <Image
                  source={require('../assets/images/no-image.svg')}
                  style={styles.mainImage}
                  contentFit="cover"/>
              )}

              {/* Prev Button */}
              {currentIndex > 0 && (
                <TouchableOpacity style={styles.prevButton} onPress={prevImage}>
                  <Ionicons name="chevron-back" size={28} color="#fff" />
                </TouchableOpacity>
              )}

              {/* Next Button */}
              {currentIndex < image.length - 1 && (
                <TouchableOpacity style={styles.nextButton} onPress={nextImage}>
                  <Ionicons name="chevron-forward" size={28} color="#fff" />
                </TouchableOpacity>
              )}

              {/* Image count */}
              <View style={styles.imageCount}>
                <Text style={styles.imageCountText}>
                  {currentIndex + 1} / {image.length}
                </Text>
              </View>
            </View>
            {/* <View style={styles.logoBox} /> */}
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.jobTitle}>{jobs?.job_type}</Text>
              <Text style={styles.company}>{jobs?.job_designation}</Text>
              <Text style={styles.posted}>{jobs?.created_at}</Text>
            </View>


            {/* Job Description */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Job description</Text>
              <Text style={styles.description}>
                {jobs?.job_description || "No description available."}
              </Text>
              {/* <Text style={styles.seeMore}>See more ▼</Text> */}
            </View>

            {/* Job Info Grid */}
            <View style={styles.infoGrid}>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Category</Text>
                <Text style={styles.infoValue}>{jobs?.category}</Text>
              </View>
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Job type</Text>
                <Text style={styles.infoValue}>Full time</Text>
              </View>
            </View>
            <ImageViewing
              images={imageUrls}
              imageIndex={currentIndex}
              visible={isVisible}
              onRequestClose={() => setIsVisible(false)}
            />
            <View style={styles.infoGrid}>
              {/* <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Salary</Text>
              <Text style={styles.infoValue}>{jobs?.salary}</Text>
            </View> */}
              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>Raipur</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </ScrollView>
      {/* Apply Button */}
      <TouchableOpacity style={styles.applyBtn}>
        <Text style={styles.applyText}>Apply now</Text>
      </TouchableOpacity>
    </View>
  );
};

export default JobDetailScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#E6F4FF" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    justifyContent: "space-between",
    backgroundColor: "#fff",
  },
  logoImage: {
    width: 70,
    height: 70,
  },
  headerTitle: { fontSize: 18, fontWeight: "600", color: "#000", flex: 1 },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 15,
  },
  jobHeader: { flexDirection: "row", alignItems: "center" },
  logoBox: {
    width: 45,
    height: 45,
    backgroundColor: "#4285F4",
    borderRadius: 6,
    backgroundImage: `url("")`,
  },
  jobTitle: { fontSize: 16, fontWeight: "700", color: "#000" },
  company: { fontSize: 13, color: "#555" },
  posted: { fontSize: 12, color: "gray" },
  section: { marginTop: 15 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    marginBottom: 6,
    marginTop: 10,
  },
  skillsContainer: { flexDirection: "row", flexWrap: "wrap" },
  skillBadge: {
    borderWidth: 1,
    borderColor: "#2AA6FF",
    borderRadius: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    margin: 4,
    marginTop: 10,
  },
  skillText: { fontSize: 12, color: "#2AA6FF", fontWeight: "500" },
  description: { fontSize: 13, color: "#444", lineHeight: 20 },
  seeMore: { fontSize: 12, color: "#2AA6FF", marginTop: 4 },
  infoGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
  infoBox: { flex: 1 },
  infoLabel: { fontSize: 12, color: "#888" },
  infoValue: { fontSize: 14, fontWeight: "600", color: "#000", marginTop: 3 },
  applyBtn: {
    backgroundColor: "#2AA6FF",
    margin: 12,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  applyText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  imageContainer: { position: "relative" },
  mainImage: {
    width: "100%",
    height: width * 0.65,
    resizeMode: "cover",
  },
  prevButton: {
    position: "absolute",
    left: 15,
    top: "45%",
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    padding: 6,
  },
  nextButton: {
    position: "absolute",
    right: 15,
    top: "45%",
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    padding: 6,
  },
  imageCount: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageCountText: { color: "#fff", fontSize: 12 },
});
