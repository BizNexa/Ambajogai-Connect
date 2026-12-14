import { Image } from "expo-image";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import JobSection from "../../../components/JobSection";
import PropertiesSection from "../../../components/PropertiesSection";
import OffersSection from "../../../components/OffersSection";
import EventsSection from "../../../components/EventsSection";
import BuySellSection from "../../../components/BuySellSection";
import { Ionicons } from "@expo/vector-icons";
import { router, useNavigation, useSegments } from "expo-router";
import axios from "axios";
import { API_BASE } from "@/constants/api";

type NewsItem = {
  id: string;
  title: string;
  description: string;
  city: string;
  created_at: string;
  media_type: string;
  media_file: string;
  media_link: string;
  image: string;
  price: string;
  full_location: string;
  address: string;
};
type SliderItem = {
  id: string;
  text: string;
};

const { width } = Dimensions.get("window");
const cardWidth = width * 0.9;
const menuItems = [
  {
    title: "News",
    icon: require("assets/icons/1201.png"),
    bg: "#E6F2EA",
    route: "news",
  },
  {
    title: "Offers",
    icon: require("assets/icons/275667032.png"),
    bg: "#FFE9E5",
    route: "offer",
  },
  {
    title: "Jobs",
    icon: require("assets/icons/61.png"),
    bg: "#FFF6E3",
    route: "jobs",
  },
  {
    title: "Buy/Sell",
    icon: require("assets/icons/41.png"),
    bg: "#DCF4F5",
    route: "buySell",
  },
  {
    title: "Properties",
    icon: require("assets/icons/home.png"),
    bg: "#DCF4F5",
    route: "properties",
  },
  {
    title: "Events",
    icon: require("assets/icons/51.png"),
    bg: "#FFE8F2",
    route: "events",
  },
];
const sliderData: SliderItem[] = [
  { id: "1", text: "Get 5% Off" },
  { id: "2", text: "Get 5% Off" },
  { id: "3", text: "Get 5% Off" },
];
const AddItems = [
  {
    label: "News",
    color: "#FFE6F2",
    icon: "newspaper-outline",
    textColor: "#E91E63",
    route: "createAds",
  },
  {
    label: "Buy/Sell",
    color: "#E6F4FF",
    icon: "cart-outline",
    textColor: "#2196F3",
    route: "createBuySell",
  },
  {
    label: "Properties",
    color: "#FFF1E6",
    icon: "home-outline",
    textColor: "#FF9800",
    route: "createProperties",
  },
  {
    label: "Offers",
    color: "#FFF9E6",
    icon: "pricetag-outline",
    textColor: "#FFC107",
    route: "createoffers",
  },
  {
    label: "Jobs",
    color: "#E6F1FF",
    icon: "briefcase-outline",
    textColor: "#3F51B5",
    route: "createJobs",
  },
  {
    label: "Events",
    color: "#E6FFF7",
    icon: "calendar-outline",
    textColor: "#009688",
    route: "createEvents",
  },
];

const CardSlider = () => {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [newsData, setNewsData] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  const flatListRef = useRef<FlatList<any>>(null);
  const currentIndex1 = useRef(0);
  const segments = useSegments();
  const flatListRef1 = useRef<FlatList<any>>(null);
  const DUMMY_YOUTUBE_THUMB =
    "https://img.icons8.com/color/344/youtube-play.png";
  // ✅ Fetch News via Axios
  const loadNews = async () => {
    try {
      setLoading(true);
      // const token = await AsyncStorage.getItem("userToken");
      // if (!token) throw new Error("User token not found");
      const response = await axios.get(`${API_BASE}/api/all-news`);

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
        media_type: item.media_type || "file",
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

  useEffect(() => {
    loadNews();
  }, [segments]);

  const handleScroll = () => {
    if (flatListRef.current) {
      currentIndex1.current = (currentIndex1.current + 1) % sliderData.length;
      flatListRef.current.scrollToIndex({
        index: currentIndex1.current,
        animated: true,
      });
    }
  };
  // Autoplay slider 1
  // ✅ Autoplay for offer slider
  useEffect(() => {
    const timer = setInterval(() => {
      if (flatListRef.current) {
        currentIndex1.current = (currentIndex1.current + 1) % sliderData.length;
        flatListRef.current.scrollToIndex({
          index: currentIndex1.current,
          animated: true,
        });
      }
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Autoplay slider 2
  // ✅ Autoplay for offer slider
  useEffect(() => {
    const timer = setInterval(() => {
      if (flatListRef.current) {
        currentIndex1.current = (currentIndex1.current + 1) % sliderData.length;
        flatListRef.current.scrollToIndex({
          index: currentIndex1.current,
          animated: true,
        });
      }
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // // Offer Slider
  useEffect(() => {
    const timer = setInterval(handleScroll, 2500);
    return () => clearInterval(timer);
  }, []);
  const renderItem = ({ item }: { item: NewsItem }) => {
    // Determine image source based on media_type
    const imageSource =
      item.media_type === "file"
        ? { uri: `${API_BASE}/` + item.image } // actual image
        : DUMMY_YOUTUBE_THUMB; // dummy YouTube image

        // if(true)
        //   return <View><Text>Yeaah</Text></View>
    return (
      <View style={styles.card2}>
        {/* Image */}
        <View style={styles.imageWrapper}>
          <Image source={imageSource} style={styles.image} />
        </View>

        {/* Title + Price */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{item?.title}</Text>
          <Text style={styles.price}>{item?.price}</Text>
        </View>

        {/* Location */}
        {/* <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color="#777" />
          <Text style={styles.infoText}>{item.city}</Text>
        </View> */}
      </View>
    );
  };
  
  return (
    <>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        {/* Menu Grid */}
        <View style={styles.menuGrid}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={() => navigation.navigate(item.route as never)}
            >
              <View
                style={[styles.menuIconWrapper, { backgroundColor: item.bg }]}
              >
                <Image source={item.icon} style={styles.menuIcon} />
              </View>
              <Text style={styles.menuText}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Top Section - Slider */}
        {/* <View style={styles.container2}>
          <FlatList
            ref={flatListRef}
            data={sliderData}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={styles.topRow}>
                <View style={styles.leftSide}>
                  <Image
                    source={require("assets/images/Image (1).png")}
                    style={styles.carImage}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.rightSide}>
                  <Text style={styles.subTitle}>New User Offers</Text>
                  <Text style={styles.offerText}>{item.text}</Text>
                  <TouchableOpacity
                    style={styles.grabButton}
                    onPress={() => {
                      router.push("/offerDetails");
                    }}
                  >
                    <Text style={styles.grabText}>Grab Offer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        </View> */}

        {/* Bottom Section */}
        {/* <View style={styles.bottomRow}>
          <View style={styles.bottomSectionLeft}>
            <Text style={styles.loftTitle}>ONE VICKER STREET</Text>
          </View>
          <Image
            // source={{
            //   uri: "https://cdn.pixabay.com/photo/2018/02/24/14/56/hotel-3179406_1280.jpg",
            // }}
            source={require("assets/images/Image.png")}
            style={styles.loftImage}
          />
          <View style={styles.loftTextContainer}>
            <Text style={styles.loftTitle}>
              Now leasing two & three bed luxury lofts
            </Text>
            <TouchableOpacity>
              <Text style={styles.bookTour}>Book a tour →</Text>
            </TouchableOpacity>
          </View>
        </View> */}
        {/* Slider 1 */}
        <View style={styles.cardContainer}>
          <View style={styles.flex}>
            <Text style={styles.heading}>Trending News</Text>
            <Pressable onPress={() => router.push("/news")}>
              <Text style={styles.linkButton}>See all</Text>
            </Pressable>
          </View>
          <View style={styles.container}>
            <FlatList
              ref={flatListRef1}
              data={newsData}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={renderItem}
              // initialScrollIndex={currentIndex1}
              getItemLayout={(data, index) => ({
                length: cardWidth,
                offset: cardWidth * index,
                index,
              })}
            />
          </View>
        </View>

        {/* Second Section */}
        <JobSection />
        {/* Third Section */}
        <PropertiesSection/>
        {/* Fourth Section */}
        <OffersSection/>
        {/* Fifth Section */}
        <EventsSection/>
        {/* Sixth Section */}
        <BuySellSection/>
      </ScrollView>
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        {/* Close when tapping outside */}
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            {/* Stop propagation when tapping inside */}
            <TouchableWithoutFeedback>
              <View style={styles.modalBox}>
                <View style={styles.menuGrid}>
                  {AddItems.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[styles.menuItem, { backgroundColor: item.color }]}
                      onPress={() => navigation.navigate(item.route as never)}
                    >
                      <Ionicons
                        name={item.icon as any}
                        size={18}
                        color={item.textColor}
                        style={{ marginRight: 6 }}
                      />
                      <Text
                        style={[styles.menuText, { color: item.textColor }]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

export default CardSlider;

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    width: "100%",
    paddingHorizontal: "5%",
  },
  heading: {
    textAlign: "center",
    paddingVertical: 10,
    fontSize: width * 0.05,
    fontWeight: "700",
  },
  flex: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    paddingHorizontal: "4%",
    backgroundColor: "#fff",
  },
  linkButton: {
    color: "#A9A9A9",
    fontSize: width * 0.04,
    marginTop: 14,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingBottom: 10,
    backgroundColor: "#fff",
  },
  menuItem: {
    width: "31%",
    backgroundColor: "#F9F9F9",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    marginBottom: 2,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  menuIconWrapper: {
    borderRadius: 50,
    padding: 10,
    marginBottom: 8,
  },
  menuIcon: {
    width: 30,
    height: 30,
    resizeMode: "contain",
  },
  menuText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  topRow: {
    flexDirection: "row",
    width: width,
    backgroundColor: "#E6F3FF",
    overflow: "hidden",
  },
  leftSide: {
    width: "45%",
  },
  rightSide: {
    width: "55%",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: 15,
    backgroundColor: "#00AEEF",
  },
  carImage: {
    width: "100%",
    height: "100%",
  },
  cardContainer: {
    backgroundColor: "#fff",
    marginTop: 16,
    paddingBottom: 16,
  },
  subTitle: {
    color: "#fff",
    fontSize: 14,
    marginBottom: 5,
  },
  offerText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
  },
  grabButton: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  grabText: {
    color: "#00AEEF",
    fontWeight: "bold",
  },
  bottomRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    overflow: "hidden",
    height: 130,
  },
  loftImage: {
    flex: 1,
    height: "100%",
  },
  loftTextContainer: {
    flex: 1,
    backgroundColor: "#03A9F4",
    padding: 10,
    justifyContent: "center",
  },
  loftTitle: {
    color: "#fff",
    fontSize: 14,
    marginVertical: 5,
  },
  bookTour: {
    color: "#fff",
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
  bottomSectionLeft: {
    backgroundColor: "#03A9F4",
    padding: 10,
    justifyContent: "center",
  },
  modalBox: {
    width: width * 0.9,
    borderRadius: 12,
    backgroundColor: "#fff",
    padding: 8,
    borderWidth: 1,
    borderColor: "#2ABAFF",
    marginBottom: 150,
  },
  card2: {
    backgroundColor: "#F5F9FE",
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
  container2: {
    flex: 1,
    marginBottom: 10,
  },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 10,
    backgroundColor: "#2ABAFF",
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
});
