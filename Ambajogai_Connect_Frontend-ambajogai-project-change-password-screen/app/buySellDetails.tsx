// PropertyDetails.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Icon from "react-native-vector-icons/Ionicons";
import { API_BASE } from "@/constants/api";
import { router, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import RenderHtml from "react-native-render-html";
import ImageViewing from "react-native-image-viewing";
const { width } = Dimensions.get("window");


export default function PropertyDetails() {
  const params = useLocalSearchParams();
  const buysellData = JSON.parse(params.params as string);
  const images = buysellData.image;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const source = {
    html: buysellData.description,
  }
  // Next image function
  const nextImage = () => {
    if (currentIndex < images.length - 1) {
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
    <>
      {/* Header */}
      <View style={styles.header}>
        <Icon
          name="chevron-back"
          size={22}
          color="#000"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Details</Text>
      </View>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Image with counter */}
        <View style={styles.imageContainer}>
          {images.length > 0 ? (
            <TouchableOpacity onPress={()=> setIsVisible(true)}>
              <Image
                source={{ uri: buysellData.image[currentIndex].uri }}
                style={styles.mainImage}
              />
            </TouchableOpacity>

          ) : (
            <Image
              source={require('../assets/images/no-image.svg')}
              style={styles.mainImage}
              contentFit="cover"
            />
          )}

          {/* Prev Button */}
          {currentIndex > 0 && (
            <TouchableOpacity style={styles.prevButton} onPress={prevImage}>
              <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
          )}

          {/* Next Button */}
          {currentIndex < images.length - 1 && (
            <TouchableOpacity style={styles.nextButton} onPress={nextImage}>
              <Ionicons name="chevron-forward" size={28} color="#fff" />
            </TouchableOpacity>
          )}

          {/* Image count */}
          <View style={styles.imageCount}>
            <Text style={styles.imageCountText}>
              {currentIndex + 1} / {images.length}
            </Text>
          </View>
        </View>

        {/* Title & Description */}
        <View style={styles.section}>
          <Text style={styles.title}>{buysellData?.name}</Text>
          <Text style={styles.subtitle}>{buysellData?.category}</Text>
          <Text style={styles.description}>
            <RenderHtml
              contentWidth={width}
              source={source}
            />
          </Text>
        </View>

        {/* Item Information */}
        <View style={styles.section}>
          <View style={styles.infoHeader}>
            <Text style={styles.infoTitle}>Item information</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>City</Text>
            <Text style={styles.infoValue}>{buysellData?.city}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Condition</Text>
            <Text style={styles.infoValue}>{buysellData?.condition}</Text>
          </View>
        </View>
        <ImageViewing
          images={images}
          imageIndex={currentIndex}
          visible={isVisible}
          onRequestClose={() => setIsVisible(false)}
        />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  imageContainer: { position: "relative" },
  mainImage: { width: "100%", height: width * 0.6, marginTop: 16, },
  imageCounter: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  imageCounterText: { color: "#fff", fontSize: 12 },

  section: { padding: 16 },

  title: { fontSize: 18, fontWeight: "bold", color: "#000" },
  subtitle: { fontSize: 14, color: "#555", marginBottom: 6 },
  description: { fontSize: 14, color: "#666", lineHeight: 20 },

  infoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  infoTitle: { fontSize: 16, fontWeight: "600", color: "#000" },
  linkText: { fontSize: 14, color: "#2ABAFF" },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  infoLabel: { fontSize: 14, color: "#666" },
  infoValue: { fontSize: 14, fontWeight: "500", color: "#000" },

  ownerCard: {
    flexDirection: "row",
    alignItems: "center",
    margin: 16,
    padding: 12,
    backgroundColor: "#f9f9f9",
    borderRadius: 12,
    elevation: 2,
  },
  ownerImage: { width: 40, height: 40, borderRadius: 20 },
  ownerInfo: { flex: 1, marginLeft: 12 },
  ownerName: { fontSize: 15, fontWeight: "600" },
  ownerRole: { fontSize: 13, color: "#666" },
  callButton: {
    padding: 8,
    borderRadius: 50,
    backgroundColor: "#e6f0ff",
  },

  card: {
    width: 180,
    marginRight: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
    elevation: 2,
    padding: 8,
  },
  cardImage: { width: "100%", height: 90, borderRadius: 6 },
  cardTitle: { fontSize: 13, fontWeight: "500", marginTop: 6 },
  cardPrice: { fontSize: 12, color: "#2ABAFF", marginTop: 2 },
  mapImage: {
    width: width - 32,
    height: 180,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 10,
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
