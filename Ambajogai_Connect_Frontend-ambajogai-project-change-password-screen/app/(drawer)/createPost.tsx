import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons"; // For back arrow
import { router } from "expo-router";


const categories = [
  { id: "1", title: "News", route:"/createAds" },
  // { id: "2", title: "Buy/Sell", route:"/createBuySell" },
  { id: "3", title: "Properties", route:"/createProperties" },
  { id: "4", title: "Offers", route:"/createoffers" },
  { id: "5", title: "Jobs", route:"/createJobs" },
  { id: "6", title: "Events", route:"/createEvents" },
];

const AddedByYouScreen: React.FC = () => {
  const renderItem = ({ item }: { item: (typeof categories)[0] }) => {

    return (
      <TouchableOpacity
  style={[styles.item,]}
  onPress={() => {
    router.push(item.route as any);
  }}
  activeOpacity={0.7}
>
  <Text style={styles.title}>
    {item.title}
  </Text>
</TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color="#000" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Add Post</Text>
            </View>

      {/* Card */}
      <View style={styles.card}>
        
        <FlatList
          data={categories}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default AddedByYouScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#9393931A", // Light blue background
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical:20,
    paddingHorizontal:16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
    color: "#000",
  },
  card: {
    flex:1,
    backgroundColor: "#fff",
    padding: 10,
    borderColor: "#B3E5FC",
  },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#F5F9FF",
  },
  // selectedItem: {
  //   backgroundColor: "#E3F2FD",
  //   borderColor: "#2196F3",
  //   borderWidth: 1,
  // },
  title: {
    fontSize: 16,
    color: "#333",
  },
  count: {
    fontSize: 16,
    color: "#666",
  },
  selectedText: {
    color: "#2196F3",
    fontWeight: "600",
  },
  separator: {
    height: 8,
  },
});
