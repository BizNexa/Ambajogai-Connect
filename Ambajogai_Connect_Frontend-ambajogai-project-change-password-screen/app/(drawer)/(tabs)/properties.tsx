import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Dimensions,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router, useSegments } from "expo-router";
import { getAllProperties } from "@/services/properties";
import { API_BASE } from "@/constants/api";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useFocusEffect } from "@react-navigation/native";

const { width } = Dimensions.get("window");

type Properties = {
  id: string;
  title: string;
  price: string;
  full_location: string;
  properties_type: string;
  image: { image: any; images?: string }[];
  locality: string;
  description: string;
  landmark: string;
  address: string;
  city: string;
  created_at: string;
  contact_no: string;
};

const PropertyScreen: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState("Rental");
  const [properties, setProperties] = useState<Properties[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const segments = useSegments();

  const handleClick = (item: Properties) => {

    router.push({
      pathname: "/propertiesDetails",
      params: {
        id: item.id,
        title: item.title,
        price: item.price,
        full_location: item.full_location,
        properties_type: item.properties_type,
        locality: item.locality,
        description: item.description,
        address: item.address,
        city: item.city,
        created_at: item.created_at,
        contact_no: item.contact_no,
        image: JSON.stringify(item.image), // arrays/objects must be stringified 👈
      },
    });
  };

  useFocusEffect(
    useCallback(() => {
      getAllProperties();
    }, [])
  );

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await getAllProperties();
        if (Array.isArray(response)) {
          setProperties(response);
        } else if (response && Array.isArray(response.data)) {
          setProperties(response.data);
        } else {
          setProperties([]);
        }
      } catch (err) {
        console.error("Error fetching properties:", err);
        setProperties([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    getAllProperties();
  }, [segments]);

  // ✅ Category + Search Filter
  const filteredByCategoryAndSearch = useMemo(() => {
    const query = search.toLowerCase();
    return properties.filter((item) => {
      const matchCategory =
        item.properties_type?.toLowerCase() === selectedCategory.toLowerCase();

      const matchSearch =
        item.title?.toLowerCase().includes(query) ||
        item.properties_type?.toLowerCase().includes(query) ||
        item.full_location?.toLowerCase().includes(query) ||
        item.city?.toLowerCase().includes(query) ||
        item.contact_no?.toLowerCase().includes(query);

      return matchCategory && matchSearch;
    });
  }, [properties, selectedCategory, search]);

  // only show first 5 items
  const limitedProperties = filteredByCategoryAndSearch.slice(0, 5);

  const renderProperty = ({ item }: { item: Properties }) => (
    <View style={styles.card}>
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
        <Text style={styles.title}>{item?.title || "Untitled"}</Text>
        <Text style={styles.price}>{item?.price}</Text>
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color="gray" />
          <Text style={styles.location}>{item.full_location}</Text>
        </View>
        <Text style={styles.details} numberOfLines={2}>
          {item.description}
        </Text>
      </View>
    </View>
  );

  return (
    <>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons
          name="chevron-back"
          size={22}
          color="#000"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Properties</Text>
      </View>

      {
        loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignContent: 'center', height: '60%' }} >
            <ActivityIndicator size="large" color="#2ABAFF" />
          </View >
        ) :
          <ScrollView style={styles.container}>
            <Text style={styles.content}>What do you need?</Text>

            {/* Category Tabs */}
            <View style={styles.categoryContainer}>
              {["Land & Plot", "Flat & House", "Rental"].map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryButton,
                    selectedCategory === category && styles.categorySelected,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === category && styles.categoryTextSelected,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 🔍 Search Field */}
            <View style={styles.searchContainer}>
              <Ionicons name="search-outline" size={20} color="gray" />
              <TextInput
                placeholder="Search title, type, location, city, contact..."
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
              />
            </View>
            {/* <View style={{ flex: 1, justifyContent: 'center', alignContent: 'center' }}> */}
            {limitedProperties.length === 0 ? (
              <Text style={{ textAlign: "center", marginTop: 20, color: "#555" }}>
                No properties found
              </Text>
            ) : (
              <FlatList
                data={limitedProperties}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity onPress={() => handleClick(item)}>
                    {renderProperty({ item })}
                  </TouchableOpacity>
                )}
                scrollEnabled={false}
                contentContainerStyle={{ paddingBottom: 10 }}
              />
            )}
          </ScrollView>
      }

    </>
  );
};

export default PropertyScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#fff",
  },
  content: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  categoryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    backgroundColor: "#F9F9F9",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 8,
  },
  categoryButton: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  categorySelected: {
    backgroundColor: "#007AFF20",
    borderColor: "#007AFF",
  },
  categoryText: {
    fontSize: 14,
    color: "#333",
  },
  categoryTextSelected: {
    color: "#007AFF",
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    marginHorizontal: 8,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  image: {
    width: "100%",
    height: width * 0.5,
    resizeMode: "cover",
  },
  cardContent: {
    padding: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
  },
  price: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2ABAFF",
    marginBottom: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  location: {
    fontSize: 12,
    color: "gray",
    marginLeft: 4,
  },
  details: {
    fontSize: 12,
    color: "gray",
  },
});
