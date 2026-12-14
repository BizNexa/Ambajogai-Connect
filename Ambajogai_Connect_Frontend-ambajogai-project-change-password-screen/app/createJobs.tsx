import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE } from "@/constants/api";

type Option = {
  label: string;
  value: string;
  disabled?: boolean;
};

interface FormValues {
  job_description: string;
  job_designation: string;
  job_contact_no: string;
  job_address: string;
  images: string[];
  category: string;
}

const AddJobsForm = () => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const params = useLocalSearchParams();
  const editItem = params?.item ? JSON.parse(params.item as string) : null;
  const options: Option[] = [
    { label: "Data Entry & Back Office", value: "Data Entry & Back Office" },
    { label: "Sales & Marketing ", value: "Sales & Marketing " },
    { label: "Bpo & Telecaller", value: "Bpo & Telecaller" },
    { label: "Driver", value: "Driver" },
    { label: "Office Assistant", value: "Office Assistant" },
    { label: "Delivery & Collection", value: "Delivery & Collection" },
    { label: "Teacher", value: "Teacher" },
    { label: "Cook", value: "Cook" },
    { label: "Other", value: "Other" },
  ];

  const handleSelect = (item: Option) => {
    if (!item.disabled) {
      setSelected(item.label);
      setValue("category", item.label);
      setOpen(false);
    }
  };

  const {
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      job_designation: "",
      job_contact_no: "",
      job_address: "",
      job_description: "",
      category: "",
      images: [],
    },
  });

  useEffect(() => {
    if (!params?.item) {
      setIsEditing(false);
      return;
    }

    let parsedItem = null;
    try {
      parsedItem =
        typeof params.item === "string" ? JSON.parse(params.item) : params.item;
      setIsEditing(true);
    } catch (e) {
      console.warn("❌ Failed to parse params.item:", e);
      return;
    }

    if (parsedItem) {
      const prefilledImages: string[] = [];

      // ✅ Corrected image parsing logic
      if (parsedItem.images && Array.isArray(parsedItem.images)) {
        parsedItem.images.forEach((imgObj: any) => {
          // Check for different possible image properties
          if (imgObj && imgObj.images) {
            const imageUrl = imgObj.images.startsWith("http")
              ? imgObj.images
              : `${API_BASE}/${imgObj.images}`;
            prefilledImages.push(imageUrl);
          }
          else if (imgObj && imgObj.imagep) {
            const imageUrl = imgObj.imagep.startsWith("http")
              ? imgObj.imagep
              : `${API_BASE}/${imgObj.imagep}`;
            prefilledImages.push(imageUrl);
          } else if (imgObj && imgObj.url) {
            const imageUrl = imgObj.url.startsWith("http")
              ? imgObj.url
              : `${API_BASE}/${imgObj.url}`;
            prefilledImages.push(imageUrl);
          }
        });
      }

      reset({
        job_address: parsedItem.job_address || "",
        job_designation: parsedItem.job_designation || "",
        category: parsedItem.category || "",
        job_contact_no: parsedItem.job_contact_no || "",
        job_description: parsedItem.job_description || "",
        images: prefilledImages,
      });

      if (parsedItem.category) {
        setSelected(parsedItem.category);
      }
    }
  }, [params?.item]);
  // 📸 Image Picker
  const pickImages = async (
    onChange?: (val: string[]) => void,
    currentImages: string[] = []
  ) => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "We need access to your gallery!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const selectedBase64 = result.assets.map((asset) => {
          const mime = asset.type || "image/jpeg";
          return `data:${mime};base64,${asset.base64}`;
        });

        const updated = [...currentImages, ...selectedBase64];
        if (onChange) onChange(updated);
        else setValue("images", updated);
      }
    } catch (error) {
      console.error("Image Picker Error:", error);
      Alert.alert("Error", "Failed to pick images. Please try again.");
    }
  };

  const removeImage = (
    index: number,
    currentImages: string[],
    onChange: (val: string[]) => void
  ) => {
    const updated = currentImages.filter((_, i) => i !== index);
    onChange(updated);
  };

  // 🟢 Form Submit
  const onSubmit = async (data: FormValues) => {
    // ... validation code same as before

    try {
      const token = await AsyncStorage.getItem("userToken");

      if (!token) {
        Alert.alert("Error", "Authentication token not found");
        return;
      }

      // ✅ Fixed image payload for multiple images
      const imagePayload = data.images
        .map((img) => (img.startsWith("data:image") ? img : null))
        .filter(Boolean);

      const payload = {
        job_designation: data.job_designation,
        job_address: data.job_address,
        job_contact_no: data.job_contact_no,
        job_description: data.job_description,
        category: data.category,
        images: imagePayload.length > 0 ? imagePayload : data.images || [],
      };

      let response;
      if (editItem?.id) {
        response = await axios.patch(
          `${API_BASE}/api/jobs/${editItem.id}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
      } else {
        response = await axios.post(`${API_BASE}/api/jobs`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      }

      Alert.alert(
        "Success",
        editItem?.id ? "Job updated successfully!" : "Job posted successfully! Visible after admin approval."
      );
      router.replace("/jobs");
    } catch (error: any) {
      console.error("❌ API Error:", error);
      Alert.alert(
        "Error",
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Something went wrong"
      );
    }
  };
  return (
    <>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={22}
          color="#000"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>
          {isEditing ? "Edit Job" : "Add Job"}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Job Designation */}
          <Text style={styles.label}>Job Designation</Text>
          <Controller
            control={control}
            name="job_designation"
            render={({ field: { value, onChange } }) => (
              <TextInput
                placeholder="Ex. Computer Operator"
                style={styles.input}
                placeholderTextColor="#999"
                value={value}
                onChangeText={onChange}
              />
            )}
          />

          {/* Upload Image */}
          <Text style={styles.label}>Images {!isEditing && "(Required)"}</Text>
          <Controller
            control={control}
            name="images"
            render={({ field: { value, onChange } }) => (
              <>
                <TouchableOpacity
                  style={styles.uploadBox}
                  onPress={() => pickImages(onChange, value || [])}
                >
                  <Ionicons
                    name="cloud-upload-outline"
                    size={28}
                    color="#2ABAFF"
                  />
                  <Text style={styles.uploadText}>Upload Images</Text>
                  <Text style={styles.uploadSubText}>
                    {value?.length || 0} image(s) selected
                  </Text>
                </TouchableOpacity>

                {value && value.length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.imagesScrollView}
                  >
                    {value.map((uri, index) => (
                      <View key={index} style={styles.imageContainer}>
                        <Image
                          source={{ uri }}
                          style={styles.previewImage}
                          contentFit="cover"
                        />
                        <TouchableOpacity
                          style={styles.removeImageButton}
                          onPress={() => removeImage(index, value, onChange)}
                        >
                          <Ionicons name="close" size={16} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                )}
              </>
            )}
          />

          {/* Categories */}
          <View>
            <Text style={styles.label}>Categories</Text>
            <TouchableOpacity
              style={styles.trigger}
              onPress={() => setOpen(!open)}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 15, color: selected ? "#333" : "#999" }}>
                {selected || "Select category"}
              </Text>
              <Ionicons
                name={open ? "chevron-up" : "chevron-down"}
                size={20}
                color="black"
              />
            </TouchableOpacity>

            {open && (
              <View style={styles.dropdown}>
                {options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.option, option.disabled && styles.disabled]}
                    onPress={() => handleSelect(option)}
                    disabled={!!option.disabled}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        option.disabled && { color: "#aaa" },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <Controller
            control={control}
            name="job_description"
            render={({ field: { value, onChange } }) => (
              <TextInput
                placeholder="Enter job description (minimum 10 characters)"
                style={[
                  styles.input,
                  { height: 100, textAlignVertical: "top" },
                ]}
                multiline
                placeholderTextColor="#999"
                value={value}
                onChangeText={onChange}
              />
            )}
          />

          {/* Contact number */}
          <Text style={styles.label}>Contact number</Text>
          <Controller
            control={control}
            name="job_contact_no"
            render={({ field: { value, onChange } }) => (
              <TextInput
                placeholder="Ex. 7894561230"
                style={styles.input}
                keyboardType="numeric"
                maxLength={10}
                placeholderTextColor="#999"
                value={value}
                onChangeText={onChange}
              />
            )}
          />

          {/* Address */}
          <Text style={styles.label}>Address</Text>
          <Controller
            control={control}
            name="job_address"
            render={({ field: { value, onChange } }) => (
              <TextInput
                placeholder="Ex. Pune, India"
                style={styles.input}
                placeholderTextColor="#999"
                value={value}
                onChangeText={onChange}
              />
            )}
          />

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.postButton}
              onPress={handleSubmit(onSubmit)}
            >
              <Text style={styles.postText}>
                {isEditing ? "Update" : "Post"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

// ✅ Styles unchanged
const styles = StyleSheet.create({
  container: { padding: 16, flexGrow: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomColor: "#ddd",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
    color: "#000",
  },
  label: { fontSize: 14, fontWeight: "500", marginBottom: 6, color: "#000" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 16,
    backgroundColor: "#fff",
  },
  uploadBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#fff",
  },
  uploadText: {
    marginTop: 6,
    fontSize: 14,
    color: "#2ABAFF",
    fontWeight: "500",
  },
  uploadSubText: { marginTop: 4, fontSize: 12, color: "#666" },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 30,
  },
  backButton: {
    borderWidth: 1,
    borderColor: "#2ABAFF",
    borderRadius: 8,
    paddingVertical: 12,
    flex: 1,
    marginRight: 8,
    alignItems: "center",
  },
  postButton: {
    backgroundColor: "#2ABAFF",
    borderRadius: 8,
    paddingVertical: 12,
    flex: 1,
    marginLeft: 8,
    alignItems: "center",
  },
  backText: { color: "#2ABAFF", fontSize: 14, fontWeight: "600" },
  postText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  trigger: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    width: "100%",
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    backgroundColor: "#fff",
    marginBottom: 16,
  },
  option: { padding: 12 },
  disabled: { backgroundColor: "#f2f2f2" },
  optionText: { fontSize: 14, color: "#333" },
  imagesScrollView: { marginTop: 10, marginBottom: 16 },
  imageContainer: { position: "relative", marginRight: 8 },
  removeImageButton: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  previewImage: { width: 100, height: 100, borderRadius: 8 },
});

export default AddJobsForm;
