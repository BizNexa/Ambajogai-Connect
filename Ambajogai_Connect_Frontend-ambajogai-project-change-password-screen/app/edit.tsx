import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const EditPropertiesScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="arrow-back" size={22} color="#000" />
        <Text style={styles.headerTitle}>Edit Properties</Text>
        <Ionicons name="eye-outline" size={22} color="#000" />
      </View>

      {/* Form */}
      <ScrollView
        style={styles.form}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Property Title */}
        <Text style={styles.label}>Property Title</Text>
        <TextInput style={styles.input} placeholder="Ex. What's trending now.." />

        {/* Location */}
        <Text style={styles.label}>Location</Text>
        <TextInput style={styles.input} placeholder="Ex. @Michel" />

        {/* Property size */}
        <Text style={styles.label}>Property size</Text>
        <TextInput style={styles.input} placeholder="Ex. @Michel" />

        {/* Property Description */}
        <Text style={styles.label}>Property Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Write about what you think.."
          multiline
        />

        {/* Monthly Rent */}
        <Text style={styles.label}>Monthly rent</Text>
        <TextInput style={styles.input} placeholder="Ex. What's trending now.." />

        {/* Number of Rooms */}
        <Text style={styles.label}>Numbers of room</Text>
        <TextInput style={styles.input} placeholder="Ex. What's trending now.." />

        {/* Map Location */}
        <Text style={styles.label}>Map location</Text>
        <View style={styles.mapContainer}>
          <Image
            source={{
              uri: "https://maps.gstatic.com/tactile/basepage/pegman_sherlock.png",
            }}
            style={styles.map}
            resizeMode="cover"
          />
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Save Property</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default EditPropertiesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E0F7FF", // Light blue background
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },
  form: {
    flex: 1,
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
    color: "#000",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  mapContainer: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#eee",
    marginBottom: 20,
  },
  map: {
    width: "100%",
    height: "100%",
  },
  button: {
    backgroundColor: "#2196F3",
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
    width: width * 0.9,
    alignSelf: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
