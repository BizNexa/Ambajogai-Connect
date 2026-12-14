// ArticleScreen.tsx
import React, { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter, useSegments } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import YoutubePlayer, { YoutubeIframeRef } from "react-native-youtube-iframe";
import { API_BASE } from "@/constants/api";
import { Image } from "expo-image";
import { useWindowDimensions } from 'react-native';
import RenderHtml from 'react-native-render-html';
import { useEffect } from "react";
import { NewsDetailResponse, MediaFile } from "@/types";
import { getNewsDetail } from "@/services/news";
import ImageViewing from "react-native-image-viewing";

const { width } = Dimensions.get("window");
const cardWidth = width * 0.9;

const ArticleScreen = () => {
  const parsedUrl: { id: string } = useLocalSearchParams();
  const segments = useSegments();
  const [newsDetail, setNewsDetail] = useState<NewsDetailResponse>({
    id: "",
    title: "",
    description: "",
    city: "",
    created_at: "",
    media_file: [],
    media_link: "",
  });
  const [loadingNews, setLoadingNews] = useState(true);
  const [imageUrls, setImageUrls] = useState<{ uri: string }[]>([]);
  useEffect(() => {
    (async () => {
      setLoadingNews(true);
      const newsDetail = await getNewsDetail(parsedUrl.id);
      if (newsDetail) {
        setNewsDetail({
          id: newsDetail.id,
          title: newsDetail.title,
          description: newsDetail.description,
          city: newsDetail.city,
          created_at: newsDetail.created_at,
          media_file: newsDetail.media_file,
          media_link: newsDetail.media_link,
        });
        const imageUrls = newsDetail.media_file.map((img: MediaFile) => ({
          uri: `${API_BASE}/${img.images}`,
        }));
        setImageUrls(imageUrls);
      }
      setLoadingNews(false);
    })()
  }, [segments]);

  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false); // viewer open/close
  const nextImage = () => {
    if (currentImageIndex < newsDetail.media_file.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };

  const prevImage = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex(currentImageIndex - 1);
    }
  };

  const playerRef = useRef<YoutubeIframeRef>(null);

  // Handle video end
  const onStateChange = useCallback((state: string) => {
    if (state === "ended") {
      console.log("Video finished");
    }
  }, []);

  const handleBack = () => {
    router.back();
  };

  const source = {
    html: newsDetail.description as string,
  };
  const { width } = useWindowDimensions();
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          News Details
        </Text>
      </View>

      {
        !loadingNews ?
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* ✅ Show image or YouTube video */}
            {newsDetail.media_link ? (
              <View style={styles.youtubeContainer}>
                <YoutubePlayer
                  ref={playerRef}
                  height={220}
                  width={width - 20}
                  play={true}
                  videoId={newsDetail.media_link}
                  onChangeState={onStateChange}
                />
              </View>
            ) : (

              <View style={styles.imageContainer}>
                {newsDetail.media_file.length > 0 ? (
                  <TouchableOpacity onPress={() => setIsVisible(true)}>
                    <Image
                      source={{ uri: `${API_BASE}/${newsDetail.media_file[currentImageIndex].images}` }}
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
                {currentImageIndex > 0 && (
                  <TouchableOpacity style={styles.prevButton} onPress={prevImage}>
                    <Ionicons name="chevron-back" size={28} color="#fff" />
                  </TouchableOpacity>
                )}
                {/* Next Button */}
                {currentImageIndex < newsDetail.media_file.length - 1 && (
                  <TouchableOpacity style={styles.nextButton} onPress={nextImage}>
                    <Ionicons name="chevron-forward" size={28} color="#fff" />
                  </TouchableOpacity>
                )}

                {/* Image count */}
                <View style={styles.imageCount}>
                  <Text style={styles.imageCountText}>
                    {currentImageIndex + 1} / {newsDetail.media_file.length}
                  </Text>
                </View>
              </View>
            )}

            {/* ✅ Article Header */}
            <View style={styles.articleHeader}>
              <Text style={styles.articleTitle}>{newsDetail.title}</Text>
              <Text style={styles.metaInfo}>
                {newsDetail.created_at}
              </Text>
            </View>

            {/* ✅ Article Body */}
            <View style={styles.articleBody}>
              <Text style={styles.articleTitle}>Description</Text>
              <RenderHtml
                contentWidth={width}
                source={source}
              />
            </View>
          </ScrollView> :    <View style={{ flex: 1, justifyContent:'center', alignContent:'center' }}>
            <ActivityIndicator
              size="large"
              color="#2ABAFF"
              style={{ marginTop: 20 }}
            />
          </View>
      }
      <ImageViewing
        images={imageUrls}
        imageIndex={currentImageIndex}
        visible={isVisible}
        onRequestClose={() => setIsVisible(false)}
      />
    </View>
  );
};

export default ArticleScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#9393931A",
  },
  imageContainer: {
    position: "relative",
  },
  newsContainer: {
    width: "100%",
    paddingHorizontal: "4%",
    paddingBottom: "4%",
    marginBottom: 20,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
    elevation: 3,
  },
  sliderheading: {
    textAlign: "center",
    paddingVertical: 10,
    fontSize: width * 0.05,
    fontWeight: "700",
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 10,
    flex: 1,
    color: "#000",
  },
  articleHeader: {
    padding: 15,
    backgroundColor: "#fff",
  },
  articleTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },
  metaInfo: {
    fontSize: 13,
    color: "#555",
    marginTop: 5,
  },
  articleBody: {
    paddingHorizontal: 15,
    paddingBottom: 20,
    backgroundColor: "#fff",
  },
  subHeading: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 15,
    marginBottom: 5,
    color: "#000",
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    color: "#333",
    marginBottom: 10,
  },
  inlineImage: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    marginVertical: 15,
  },
  listItem: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000",
    marginBottom: 10,
  },
  social: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    justifyContent: "space-between",
    marginTop: 14,
    marginBottom: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    color: "#000",
    marginRight: 10,
  },
  iconsContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  youtubeContainer: {
    flex: 1,
    marginTop: 10,
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 10,
  },
  flex: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    paddingHorizontal: "4%",
    backgroundColor: "#fff",
    paddingVertical: 10,
  },
  linkButton: {
    color: "#A9A9A9",
    fontSize: width * 0.045,
    fontWeight: "600",
    marginTop: 14,
  },
  card2: {
    backgroundColor: "#F0F8FD",
    borderRadius: 12,
    padding: 10,
    width: cardWidth,
  },
  imageWrapper: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 180,
    borderRadius: 10,
  },
  shareIcon: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 6,
    borderRadius: 50,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    flex: 1,
    marginRight: 5,
  },
  price: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#3BA4F8",
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  infoText: {
    fontSize: 12,
    color: "#777",
    marginLeft: 4,
    marginRight: 8,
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
  carouselContainer: {
    position: "relative",
    width: "100%",
    backgroundColor: "#fff",
    marginVertical: 10,
  },
});
