// OffersScreen.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useSegments } from "expo-router";
import { getAllOffers } from "@/services/offer";
import { API_BASE } from "@/constants/api";
import { Image } from "expo-image";
import RenderHtml from 'react-native-render-html';
const { width } = Dimensions.get("window");

interface Offer {
  id?: string;
  discount_name: string;
  description: string;
  address: string;
  date: string;
  author: string;
  images?: { id: number; offer_id: number; images: string }[];
  contact_no: string;
}
const OffersScreen: React.FC = () => {
  const [search, setSearch] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const segments = useSegments();

  const handleClick = (item: Offer) => {
    router.push({
      pathname: "/offerDetails",
      params: { offer: JSON.stringify(item) }, // Must stringify objects
    });
  };
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getAllOffers();
        if (Array.isArray(res)) {
          setOffers(res);
        } else if (res && Array.isArray(res.data)) {
          setOffers(res.data);
        } else {
          console.error("Unexpected API response format:", res);
          setOffers([]); // fallback to empty array
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setOffers([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    getAllOffers();
  }, [segments]);

  // ✅ Filtered list based on address, description, contact_no
  const filteredOffers = useMemo(() => {
    if (!search.trim()) return offers;

    const lowerSearch = search.toLowerCase();
    return offers.filter((item) => {
      const addressMatch = item.address?.toLowerCase().includes(lowerSearch);
      const descMatch = item.description?.toLowerCase().includes(lowerSearch);
      const contactMatch = item.contact_no?.toLowerCase().includes(lowerSearch);

      return addressMatch || descMatch || contactMatch;
    });
  }, [search, offers]);

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#1DA1F2" />
      </View>
    );
  }


  const renderItem = ({ item }: { item: Offer }) => {
    // Check if images array exists and has at least one image
    const firstImage = item.images && item.images.length > 0 ? item.images[0].images : null;
    const imageUri = firstImage ? `${API_BASE}/${firstImage}` : null;
    const source = {
      html: item.description.length > 30 ? item.description.slice(0, 30) + "..." : item.description,
    }
    return (
      <TouchableOpacity onPress={() => handleClick(item)}>
        <View style={styles.card}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.offerImage}
              resizeMode="cover"
            />
          ) : (
            <Image
              source={require('../../../assets/images/no-image.svg')}
              style={styles.offerImage}
              contentFit="cover"
            />
          )}
          <View style={styles.cardContent}>
            {/* <Text style={styles.title}>{item?.discount_name || "Untitled"}</Text> */}
            <Text style={styles.desc}>
              <RenderHtml
                contentWidth={width}
                source={source}
              />
            </Text>
            <Text style={styles.meta}>{item?.address || "-"}</Text>
            <Text style={styles.meta}>{item?.contact_no || "-"}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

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
        <Text style={styles.headerTitle}>Offers</Text>
      </View>

      <SafeAreaView style={styles.container}>
        <Text style={styles.sectionTitle}>Offers for you</Text>

        {/* ✅ Search Field */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="gray" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by address, description, contact no"
            placeholderTextColor="gray"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* ✅ Filtered List */}
        <FlatList
          data={filteredOffers}
          renderItem={({ item }) => renderItem({ item })}
          keyExtractor={(item, index) => String(item.id || index)}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", marginTop: 20, color: "#555" }}>
              No offers found
            </Text>
          }
        />
      </SafeAreaView>
    </>
  );
};

export default OffersScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomColor: "#ddd",
    backgroundColor: "#fff",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginVertical: 10,
    marginLeft: 15,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 10,
    marginHorizontal: 15,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
  },
  card: {
    flexDirection: "row",
    padding: 12,
    marginHorizontal: 15,
    marginTop: 10,
    borderRadius: 10,
    backgroundColor: "#fff",
    // elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  offerImage: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: 8,
  },
  cardContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  desc: {
    fontSize: 13,
    color: "gray",
    marginVertical: 2,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
  },
  meta: {
    fontSize: 12,
    color: "gray",
  },
  dot: {
    marginHorizontal: 4,
    fontSize: 12,
    color: "gray",
  },
  noImage: {
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
