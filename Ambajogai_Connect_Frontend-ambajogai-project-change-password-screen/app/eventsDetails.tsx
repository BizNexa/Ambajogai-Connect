import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { API_BASE } from "@/constants/api";
import YoutubePlayer, { YoutubeIframeRef } from "react-native-youtube-iframe";
import ImageViewing from "react-native-image-viewing";

const { width } = Dimensions.get("window");

const EventDetailScreen: React.FC = (id: any) => {
  const params = useLocalSearchParams();
  const eventData = params?.event ? JSON.parse(params.event as string) : null;
  const images = eventData?.image || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false); // viewer open/close

  const imageUrls = images.map((img: { images: string }) => ({
    uri: `${API_BASE}/${img.images}`,
  }));
  // Handle video end
  const onStateChange = useCallback((state: string) => {
    if (state === "ended") {
      console.log("Video finished");
    }
  }, []);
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
  const playerRef = useRef<YoutubeIframeRef>(null);
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Header */}
        <View style={styles.header}>
          <Ionicons
            name="arrow-back"
            size={24}
            color="black"
            onPress={() => router.back()}
          />
          <Text style={styles.headerTitle}>Events Details</Text>
        </View>
        {/* Image with overlay and navigation */}
        <View style={styles.imageContainer}>
          {images.length > 0 ? (
            <TouchableOpacity onPress={() => setIsVisible(true)}>
              <Image
                source={{ uri: `${API_BASE}/` + images[currentIndex].images }}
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

        {/* Event Info */}
        <View style={styles.section}>
          <Text style={styles.title}>{eventData.title}</Text>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={16} color="gray" />
            <Text style={styles.rowText}>{eventData.city}</Text>
          </View>
          <View style={styles.row}>
            <Ionicons name="calendar-outline" size={16} color="gray" />
            <Text style={styles.rowText}>{eventData.date}</Text>
            <Ionicons
              name="time-outline"
              size={16}
              color="gray"
              style={{ marginLeft: 10 }}
            />
            <Text style={styles.rowText}>{eventData.time}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.subTitle}>Description</Text>
          <Text style={styles.description}>
            {eventData.description}
          </Text>
          {
            eventData.link && (
              <View style={styles.youtubeContainer}>
                <YoutubePlayer
                  ref={playerRef}
                  height={220}
                  width={width - 20}
                  play={true} // autoplay video
                  videoId={eventData.link}
                  onChangeState={onStateChange}
                />
              </View>
            )
          }
          <ImageViewing
            images={imageUrls}
            imageIndex={currentIndex}
            visible={isVisible}
            onRequestClose={() => setIsVisible(false)}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default EventDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  imageContainer: {
    position: "relative",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  headerImage: {
    width: width,
    height: 270,
    resizeMode: "cover",
  },
  badge: {
    position: "absolute",
    top: 15,
    left: 15,
    backgroundColor: "#2ABAFF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  section: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 4,
  },
  rowText: {
    marginLeft: 6,
    color: "gray",
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 10,
    marginHorizontal: 16,
  },
  ownerSection: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  ownerName: {
    fontWeight: "bold",
    fontSize: 16,
  },
  ownerRole: {
    color: "gray",
    fontSize: 14,
  },
  callButton: {
    marginLeft: "auto",
    backgroundColor: "#f0f8ff",
    padding: 8,
    borderRadius: 25,
  },
  subTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 8,
  },
  description: {
    color: "gray",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  mapContainer: {
    margin: 16,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#f5f5f5",
    height: 400,
  },
  map: {
    width: "100%",
    height: 150,
    resizeMode: "cover",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
  },
  ctaButton: {
    backgroundColor: "#2ABAFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  ctaText: {
    color: "#fff",
    fontWeight: "bold",
  },
  mainImage: {
    width: "100%",
    height: width * 0.65,
    // borderBottomLeftRadius: 20,
    // borderBottomRightRadius: 20,
    // resizeMode: "cover",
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
  youtubeContainer: {
    flex: 1,
    marginTop: 10,
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 10,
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
