// OfferDetailScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { API_BASE } from "@/constants/api";
import { Image } from "expo-image";
import ImageViewing from "react-native-image-viewing";
import RenderHtml from 'react-native-render-html';
const { width } = Dimensions.get("window");

const OfferDetailScreen: React.FC = () => {
  const params = useLocalSearchParams();

  // Parse the offer object
  const offer = params?.offer ? JSON.parse(params.offer as string) : null;
  const images: { images: string }[] = offer?.images || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false); // viewer open/close

  const imageUrls = images.map((img: { images: string }) => ({
    uri: `${API_BASE}/${img.images}`,
  }));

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
    html: offer.description 
  }
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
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

        {/* Offer Info */}
        <View style={styles.card}>
          {
            offer.description ?
              <RenderHtml
                contentWidth={width}
                source={source}
              />
              : <Text>No description available</Text>
          }
          <Text style={styles.meta}>
            {`${offer?.address}`}
          </Text>
        </View>

        {/* Offer Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Offer details</Text>
          <Text style={styles.detail}>Location: {`${offer?.address}`}</Text>
        </View>
      </ScrollView>

      {/* Contact Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.contactButton}
          onPress={() => {
            Linking.openURL(`tel:${offer?.contact_no}`);
          }}
        >
          <Text style={styles.contactText}>Contact now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default OfferDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  headerImageWrapper: {
    position: "relative",
  },
  headerImage: {
    width: width,
    height: 200,
  },
  backBtn: {
    position: "absolute",
    top: 40,
    left: 15,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 6,
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginHorizontal: 12,
    marginTop: 20,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },
  subtitle: {
    color: "#555",
    fontSize: 14,
    marginBottom: 8,
  },
  meta: {
    fontSize: 12,
    color: "#888",
  },
  badge: {
    backgroundColor: "#F3F4F6",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginTop: 10,
    alignSelf: "flex-start",
  },
  badgeText: {
    color: "#FF8C00",
    fontWeight: "500",
  },
  badgeText2: {
    color: "#000",
    fontWeight: "500",
  },
  section: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginHorizontal: 12,
    marginTop: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },
  detail: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  ownerBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 12,
    marginTop: 15,
    borderRadius: 12,
    padding: 12,
    elevation: 2,
  },
  ownerImage: {
    width: 45,
    height: 45,
    borderRadius: 25,
    marginRight: 10,
  },
  ownerName: {
    fontSize: 14,
    fontWeight: "600",
  },
  ownerRole: {
    fontSize: 12,
    color: "#666",
  },
  callBtn: {
    backgroundColor: "#E6F0FF",
    padding: 10,
    borderRadius: 25,
  },
  relatedCard: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  relatedImage: {
    width: 90,
    height: 90,
    borderRadius: 10,
    marginRight: 10,
  },
  relatedTitle: {
    fontSize: 14,
    fontWeight: "500",
  },
  relatedMeta: {
    fontSize: 12,
    color: "#888",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  contactBtn: {
    backgroundColor: "#2ABAFF",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  contactText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  flex: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10,
  },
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
  imageContainer: {
    position: "relative",
  },
  contactButton: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
});
