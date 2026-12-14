// BuySellScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  ActivityIndicator
  // Modal,
  // TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useSegments } from "expo-router";
import { getAllBuySell } from "@/services/buySell";
import { API_BASE } from "@/constants/api";
import { Image } from "expo-image";
import RenderHtml from "react-native-render-html";
const { height } = Dimensions.get("window");

const { width } = Dimensions.get("window");
const CARD_WIDTH = width / 2 - 24; // 2-column layout with padding

type BuySell = {
  id: string;
  name: string;
  description: string;
  city: string;
  price: string;
  address: string;
  contact_no: string;
  image: { image: any; images?: string }[];
};

export default function BuySellScreen() {
  const router = useRouter();
  // const navigation = useNavigation();
  // const [modalVisible, setModalVisible] = useState(false);
  const [buysellData, setBuySellData] = useState<BuySell[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const segments = useSegments();

  const handleClick = (item: BuySell) => {
    const transformedImages = Array.isArray(item.image) ? item.image.map((image) => ({ uri: `${API_BASE}/` + `${image.images}` })) : [];

    const payload = {
      ...item,
      image: transformedImages,
    };

    router.push({
      pathname: "/buySellDetails",
      params: { params: JSON.stringify(payload) },
    });
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getAllBuySell();
        if (Array.isArray(res)) {
          setBuySellData(res);
        } else if (res && Array.isArray(res.data)) {
          setBuySellData(res.data);
        } else {
          console.error("Unexpected API response format:", res);
          setBuySellData([]);
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setBuySellData([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    getAllBuySell();
  }, [segments]);

  // ✅ Filter Logic
  const filteredData = buysellData.filter((item) => {
    const query = search.toLowerCase();
    return (
      item.name?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query) ||
      item.city?.toLowerCase().includes(query) ||
      item.address?.toLowerCase().includes(query) ||
      item.contact_no?.toLowerCase().includes(query)
    );
  });

  const renderItem = ({ item }: { item: BuySell }) => {
    const source = {
      html: item.description.length > 30 ? item.description.slice(0, 30) + "..." : item.description,
    };
    return (
      <TouchableOpacity style={styles.card} onPress={() => handleClick(item)}>
        {/* Multiple images */}
        {item.image[0]?.images ? (
          <Image
            source={{ uri: `${API_BASE}/` + item.image[0].images }}
            style={styles.image}
          />
        ) : (
          <Image
            source={require('../../../assets/images/no-image.svg')}
            style={styles.image}
            contentFit="cover"
          />
        )}
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.name || "No Title"}
          </Text>
          <Text style={styles.cardSubtitle} numberOfLines={1}>
            <RenderHtml
              contentWidth={width}
              source={source}
            />
          </Text>
          <Text style={styles.cardPrice}>₹{item.price}</Text>
        </View>
        {/* Share button in top right */}
      </TouchableOpacity>
    );
  };

  return (
    <>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Buy/Sell</Text>
      </View>

      <SafeAreaView style={styles.container}>
        {/* 🔍 Search */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#aaa"
            style={{ marginLeft: 8 }}
          />
          <TextInput
            placeholder="Search title, city, address, contact..."
            placeholderTextColor="#aaa"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', alignContent: 'center' }}>
          {
            loading ?
              <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator size="large" />
              </View> :
              <FlatList
                data={filteredData}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                numColumns={2}
                columnWrapperStyle={{
                  justifyContent: "space-between",
                  marginHorizontal: 12,
                }}
                contentContainerStyle={{ paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  !loading ?
                    <Text style={{ textAlign: "center", marginTop: 30, color: "#555" }}>
                      No results found
                    </Text> : null
                }
              />
          }
        </View>
        {/* 📄 Grid List */}

        {/* ➕ Floating Action Button */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push("/createBuySell")}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    position: "relative",
  },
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    marginHorizontal: 16,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginTop: 16,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 8,
    fontSize: 14,
    color: "#000",
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    position: "relative",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardImage: {
    width: "100%",
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  cardContent: {
    padding: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  cardSubtitle: {
    fontSize: 12,
    color: "#666",
    marginVertical: 2,
  },
  cardPrice: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2ABAFF",
  },
  shareBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#2ABAFF",
    padding: 6,
    borderRadius: 16,
  },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 10,
    backgroundColor: "#2ABAFF",
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 8,
    borderTopWidth: 0.5,
    borderTopColor: "#ddd",
  },
  navItem: {
    alignItems: "center",
  },
  navText: {
    fontSize: 12,
    marginTop: 2,
    color: "#444",
  },
  modalOverlay: {
    // top: height < 700 ? 10 : 650,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  modalBox: {
    width: width * 0.9,
    borderRadius: 12,
    backgroundColor: "#fff",
    padding: 8,
    borderWidth: 1,
    borderColor: "#2ABAFF",
    marginBottom: 220,
    marginTop: height < 700 ? 10 : 500,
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
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    width: width * 0.9,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  menuWrapper: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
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
  menuText: {
    fontSize: 14,
    fontWeight: "500",
  },
  image: {
    width: "100%",
    height: width * 0.3,
    resizeMode: "cover",
  },
});
