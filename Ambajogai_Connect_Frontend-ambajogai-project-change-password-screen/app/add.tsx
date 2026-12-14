import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import WebView from "react-native-webview";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

const EditPropertiesScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="arrow-back" size={22} color="#000" onPress={() => router.back()}/>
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
          <WebView
    source={{
      uri: "https://maps.app.goo.gl/8Mdnuo2kNaR6RMCs6",
    }}
    style={styles.map}
  />
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default EditPropertiesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#9393931A", // Light blue background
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
    backgroundColor:"#fff",
    marginTop:10,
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
    mapContainer: {
    flex: 1,
    height: 400,
    borderRadius: 10,
    overflow: "hidden",
    margin: 10,
  },
  map: {
    flex: 1,
  },
});
