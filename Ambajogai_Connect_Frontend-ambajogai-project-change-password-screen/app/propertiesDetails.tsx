import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { API_BASE } from "@/constants/api";
import { Image } from "expo-image";
import ImageViewing from "react-native-image-viewing";
import { useWindowDimensions } from 'react-native';
import RenderHtml from 'react-native-render-html';

const { width } = Dimensions.get("window");

const PropertyDetails = () => {
  const property = useLocalSearchParams();
  const parsedProperty = property;
  const images = JSON.parse(parsedProperty.image as string) || [];
  const [isVisible, setIsVisible] = useState(false);
  const imageUrls = images.map((img: { images: string }) => ({
    uri: `${API_BASE}/${img.images}`,
  }));

  const [currentIndex, setCurrentIndex] = useState(0);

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

  const source = {
    html: parsedProperty.description as string,
  };
  const { width } = useWindowDimensions();

  return (
    <>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={22}
          color="black"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Properties Details</Text>
      </View>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Image with overlay and navigation */}
        <View style={styles.imageContainer}>
          {images.length > 0 ? (
            <TouchableOpacity onPress={() => setIsVisible(true)}>
              <Image
                source={{ uri: `${API_BASE}/${images[currentIndex].images}` }}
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
        {/* Full screen viewer */}
        <ImageViewing
          images={imageUrls}
          imageIndex={currentIndex}
          visible={isVisible}
          onRequestClose={() => setIsVisible(false)}
        />

        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>
            {parsedProperty?.title || "Untitled"}
          </Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={18} color="#555" />
            <Text style={styles.locationText}>
              {parsedProperty?.full_location || "Unknown Location"}
            </Text>
          </View>
          <View style={styles.locationIcons}>
            <View style={styles.iconRow}>
              <Ionicons name="home-outline" size={18} color="#555" />
              <Text style={styles.iconText}>{parsedProperty?.city}</Text>
            </View>
          </View>
        </View>
        {/* About Section */}
        <View style={styles.aboutSection}>
          <Text style={styles.aboutTitle}>Description</Text>
          <Text style={styles.aboutText}>
            <RenderHtml
              contentWidth={width}
              source={source}
            />
          </Text>
        </View>
        <View style={styles.Btn}>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => {
              Linking.openURL(`tel:${parsedProperty?.contact_no}`);
            }}
          >
            <Text style={styles.contactText}>Contact now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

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

  titleContainer: { padding: 16 },
  title: { fontSize: 18, fontWeight: "bold", color: "#222", marginBottom: 6 },
  locationRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  locationText: { fontSize: 14, color: "#555", marginLeft: 4 },
  locationIcons: { flexDirection: "row", marginTop: 6 },
  iconRow: { flexDirection: "row", alignItems: "center", marginRight: 16 },
  iconText: { marginLeft: 4, fontSize: 14, color: "#555" },

  ownerCard: { paddingHorizontal: 16, paddingVertical: 12 },
  ownerRow: { flexDirection: "row", alignItems: "center" },
  ownerImage: { width: 50, height: 50, borderRadius: 25, marginRight: 12 },
  ownerName: { fontSize: 16, fontWeight: "600" },
  ownerRole: { fontSize: 13, color: "#666" },
  callButton: {
    backgroundColor: "#2196F3",
    padding: 10,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },

  mapImage: {
    width: width - 32,
    height: 180,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 10,
  },

  aboutSection: { paddingHorizontal: 16, paddingVertical: 12 },
  aboutTitle: { fontSize: 16, fontWeight: "600", marginBottom: 6 },
  aboutText: { fontSize: 14, color: "#444", marginBottom: 8, lineHeight: 20 },

  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
  },
  price: { fontSize: 18, fontWeight: "bold", color: "#000" },
  priceUnit: { fontSize: 14, fontWeight: "400", color: "#666" },
  contactButton: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  contactText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  Btn: {
    marginTop: 20,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default PropertyDetails;
