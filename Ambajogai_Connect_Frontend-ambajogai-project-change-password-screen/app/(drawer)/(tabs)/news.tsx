import axios from "axios";
import { Feather, Ionicons } from "@expo/vector-icons";
import { router, useSegments } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Share } from "react-native";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Pressable,
  Dimensions,
} from "react-native";
import { API_BASE } from "@/constants/api";
import { Image } from "expo-image";
import { createURL } from "expo-linking";
const { width } = Dimensions.get("window");

interface ShareProps {
  title: string;
  url: string;
}

// ✅ Dummy thumbnail for YouTube links
const DUMMY_YOUTUBE_THUMB = "https://img.icons8.com/color/344/youtube-play.png";

export default function App({ title, url }: ShareProps) {
  const [searchValue, setSearchValue] = useState("");
  const [newsData, setNewsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const segments = useSegments();
  const [activePopupId, setActivePopupId] = useState<number | null>(null);

  // ✅ Fetch News via Axios
  const loadNews = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("userToken");
      if (!token) throw new Error("User token not found");

      const response = await axios.get(`${API_BASE}/api/all-news`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // ✅ Normalize response
      const newsArray = Array.isArray(response.data.data)
        ? response.data.data
        : Array.isArray(response.data.news)
          ? response.data.news
          : Array.isArray(response.data)
            ? response.data
            : [];

      // ✅ Format items
      const formatted = newsArray.map((item: any, index: number) => ({
        id: item.id?.toString() || index.toString(),
        title: item.title || "Untitled",
        description: item.description || "",
        city: item.city || "",
        created_at: item.created_at || "",
        media_type: item.media_type || "image",
        media_file: item.media_file || "",
        media_link: item.media_link || "",
      }));

      setNewsData(formatted);
    } catch (error: any) {
      console.error(
        "Error loading news:",
        error.response?.data || error.message
      );
      setNewsData([]);
    } finally {
      setLoading(false);
    }
  };


  const onNewsShare = async (item: any) => {
    try {
      const pathname = "newsDetails";
      const queryParams = {
        id: item.id,
      };
      const shareUrl = createURL(pathname, { queryParams });
      const result = await Share.share({
        message: `Hii! checkout this news at Ambajogai Connect, \n ${shareUrl}`,
        url: shareUrl,
      });
    } catch (e) {
      // Alert.alert(error.message);
      console.error("Error sharing article.")
    }
  }

  useEffect(() => {
    if (segments[segments.length - 1] === "news") {
      loadNews();
    }
  }, [segments]);

  // ✅ Navigate to details
  const handleClick = (item: any) => {

    router.push({
      pathname: "/newsDetails",
      params: {
        id: item.id,
      },
    });
  };


  // ✅ Render news card
  const RenderNewsItem = ({ item, index }: { item: any; index: number }) => {
    // Extract the first image path safely
    const images = item?.media_file?.[0]?.images;
    const firstImage =
      Array.isArray(item?.media_file) && item.media_file.length > 0
        ? images
        : null;

    const isPopupOpen = activePopupId === index;

    return (
      <TouchableOpacity
        style={styles.newsItem}
        onPress={() => handleClick(item)}
      >
        <View>
          {item.media_type === "link" && item.media_link ? (
            <Image
              source={{ uri: DUMMY_YOUTUBE_THUMB }}
              style={styles.offerImage}
              contentFit="cover"
            />
          ) : (item.media_type === "image" && item.media_file.length ? <Image
            source={{ uri: `${API_BASE}/${firstImage}` }}
            style={styles.offerImage}
            contentFit="cover"
          /> : <Image
            source={require("../../../assets/images/no-image.svg")}
            style={styles.offerImage}
          />)}
        </View>

        <View style={styles.newsContent}>
          <Text style={styles.newsTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.newsMetaRow}>
            <Text style={styles.newsMeta}>{item.city}</Text>
            <Text style={styles.newsMeta}>{item.created_at}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.shareIcon}
          onPress={(e) => onNewsShare(item)}
        >
          <Ionicons name="share-social-outline" size={24} color="#555" />
        </TouchableOpacity>

      </TouchableOpacity>
    );
  };

  // Filtered list based on searchValue (title only)
  const filteredNews = useMemo(() => {
    if (!searchValue.trim()) return newsData;
    return newsData.filter((item) =>
      item.title.toLowerCase().includes(searchValue.toLowerCase())
    );
  }, [searchValue, newsData]);
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>News</Text>
      </View>
      <View
        style={{ flex: 1, backgroundColor: "#f5f5f5", marginBottom: 10 }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#fff",
            flexDirection: "column",
            justifyContent: "flex-start",
          }}
        >
          <View style={styles.searchBar}>
            <Ionicons
              name="search-outline"
              size={20}
              color="#555"
              style={styles.icon}
            />
            <TextInput
              style={styles.input}
              placeholder="Search news by title..."
              placeholderTextColor="#888"
              value={searchValue}
              onChangeText={setSearchValue}
            />
          </View>
          <View style={{ flex: 1, justifyContent: 'center', alignContent: 'center' }}>
            {loading ? (
              <ActivityIndicator
                size="large"
                color="#2ABAFF"
                style={{ marginTop: 20 }}
              />
            ) : filteredNews.length === 0 ? (
              <Text style={{ textAlign: "center", marginTop: 20, color: "#555"}}>
                No news found.
              </Text>
            ) : (
              <ScrollView style={{ flexDirection: "column" }}>
                {filteredNews.map((newsItem, index) => (
                  <RenderNewsItem item={newsItem} index={index} key={index} />
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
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
  icon: { marginRight: 6 },
  input: { flex: 1, fontSize: 14, color: "#000" },

  newsItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
    marginTop: 10,
  },
  newsImage: {
    width: 100,
    height: 100,
    borderRadius: 6,
    marginRight: 12,
    resizeMode: "cover",
  },
  newsContent: { flex: 1, justifyContent: "center" },
  newsTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
    marginLeft: 14,
  },
  newsMetaRow: { flexDirection: "row", alignItems: "center" },
  newsMeta: { fontSize: 12, color: "#666", marginLeft: 6 },
  dot: { fontSize: 14, color: "#666", marginHorizontal: 4 },
  shareIcon: { padding: 6 },
  popup: {
    flexDirection: "row",
    position: "absolute",
    top: 73,
    left: 250,
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 100,
  },
  iconButton: { marginHorizontal: 6 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 12,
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
  image: {
    width: "100%",
    height: width * 0.5,
    resizeMode: "cover",
  },
});
