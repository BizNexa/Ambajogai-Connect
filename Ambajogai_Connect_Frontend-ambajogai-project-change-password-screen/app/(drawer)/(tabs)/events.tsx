// EventsScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useSegments } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE } from "@/constants/api";
import { getAllEvents } from "@/services/events";
import { Image } from "expo-image";

const { width } = Dimensions.get("window");

interface EventCardProps {
  id?: string;
  title: string;
  description: string;
  city: string;
  date: string;
  image: string;
  time: string;
  type?: string;
  link?: string;
}

interface Event {
  id?: string;
  title: string;
  description: string;
  city: string;
  date: string;
  image: string;
  time: string;
  type?: string;
  link?: string;
}

const EventCard: React.FC<EventCardProps> = ({
  id,
  type,
  title,
  city,
  date,
  image,
}) => {
  return (
    <View style={styles.card}>
      {image && image.length > 0 ? (
        <Image
          source={{ uri: `${API_BASE}/${image[0]?.images}` }}
          style={styles.offerImage}
          resizeMode="cover"
        />
      ) : (
        <Image
          source={require("../../../assets/images/no-image.svg")}
          style={styles.offerImage}
        />
      )}


      {type ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{type}</Text>
        </View>
      ) : null}
      <View style={styles.cardContent}>
        <View style={styles.titleRow}>
          <Text style={styles.cardTitle}>{title}</Text>
          {city ? <Text style={styles.price}>{city}</Text> : null}
        </View>

        {city ? (
          <View style={styles.row}>
            <Ionicons name="location-outline" size={16} color="gray" />
            <Text style={styles.rowText}>{city}</Text>
          </View>
        ) : null}

        <View style={styles.row}>
          <Ionicons name="calendar-outline" size={16} color="gray" />
          <Text style={styles.rowText}>{date}</Text>
          <Ionicons
            name="time-outline"
            size={16}
            color="gray"
            style={{ marginLeft: 10 }}
          />
        </View>
      </View>
    </View>
  );
};

const EventsScreen: React.FC = () => {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const segments = useSegments();

  // ✅ handleClick now receives the event object
  const handleClick = (event: Event) => {
    router.push({
      pathname: "/eventsDetails",
      params: { event: JSON.stringify(event) },
    });
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getAllEvents();

        if (Array.isArray(res)) {
          setEvents(res);
          await AsyncStorage.setItem("events", JSON.stringify(res));
        } else if (res && Array.isArray(res.data)) {
          setEvents(res.data);
          await AsyncStorage.setItem("events", JSON.stringify(res.data));
        } else {
          console.error("Unexpected API response format:", res);
          setEvents([]);
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    getAllEvents();
  }, [segments]);

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#1DA1F2" />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={24}
          color="black"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>Events</Text>
      </View>

      {/* Events List */}
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 80,
          backgroundColor: "#fff",
          marginTop: 16,
        }}
      >
        <View>
          <Text style={styles.sectionTitle}>Events for you</Text>

          {/* Search Box */}
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={20} color="gray" />
            <TextInput
              placeholder="Search address, city, location"
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
            />
            {/* <MaterialIcons name="tune" size={22} color="gray" /> */}
          </View>
          {events.length === 0 && (
            <Text style={{ textAlign: "center", marginTop: 20, color: "#555" }}>
              No events found
            </Text>
          )}
          {events
            .filter((event) =>
              search
                ? event.title.toLowerCase().includes(search.toLowerCase()) ||
                event.city.toLowerCase().includes(search.toLowerCase())
                : true
            )
            .map((event, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleClick(event)} // ✅ Pass event here
                activeOpacity={0.8}
              >
                <EventCard
                  id={event.id ?? ""}
                  type={event.type ?? ""}
                  title={event.title}
                  city={event.city ?? ""}
                  date={event.date}
                  time={event.time ?? ""}
                  image={event.image}
                  link={event.link ?? ""}
                  description={event.description ?? ""}
                />
              </TouchableOpacity>
            ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default EventsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#fff",
    borderColor: "#E5E7EB",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9F9",
    margin: 15,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginHorizontal: 15,
    marginBottom: 6,
  },
  card: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  offerImage: {
    width: "100%",
    height: width * 0.45,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  noImage: {
    backgroundColor: "#eee",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: width * 0.45,
  },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#2ABAFF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  cardContent: {
    padding: 12,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
    marginRight: 10,
  },
  price: {
    fontSize: 15,
    fontWeight: "600",
    color: "#2ABAFF",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  rowText: {
    fontSize: 13,
    color: "gray",
    marginLeft: 5,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
