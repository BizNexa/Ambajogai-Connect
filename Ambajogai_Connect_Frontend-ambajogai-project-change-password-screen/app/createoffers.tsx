import React, { useEffect, useState, useCallback } from "react";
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
import * as ImagePicker from "expo-image-picker";
import { useForm, Controller } from "react-hook-form";
import axios from "axios";
import { API_BASE } from "@/constants/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";

interface FormValues {
  address: string;
  contact_no: string;
  description: string;
  offer_status: string;
  images: string[];
}

interface Option {
  label: string;
  value: string;
  disabled?: boolean;
}

const options: Option[] = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
];

const AddOfferForm = () => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const params = useLocalSearchParams();
  const editItem = params?.item ? JSON.parse(params.item as string) : null;
  const {
    control,
    setValue,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      address: "",
      contact_no: "",
      description: "",
      offer_status: "",
      images: [],
    },
  });

  const images = watch("images");

  const prefillForm = useCallback(() => {
    if (!editItem || isInitialized) return;

    let prefilledImages = [];

    if (Array.isArray(editItem.images)) {
      prefilledImages = editItem.images
        .map((imgObj: any) => {
          const imagePath =
            typeof imgObj === "string" ? imgObj : imgObj?.images || "";

          if (!imagePath) return "";

          // Ensure clean joining of base + path
          const cleanPath = imagePath.startsWith("/")
            ? imagePath.substring(1)
            : imagePath;

          // ✅ Ensure correct URL (works for local or deployed API)
          const fullUrl = `${API_BASE}/${cleanPath}`.replace(
            /([^:]\/)\/+/g,
            "$1"
          );
          return fullUrl;
        })
        .filter(Boolean);
    }


    const statusValue = editItem.offer_status || "";

    reset({
      address: editItem.address || "",
      contact_no: editItem.contact_no || "",
      description: editItem.description || "",
      offer_status: statusValue,
      images: prefilledImages,
    });

    setSelected(statusValue);
    setIsInitialized(true);
  }, [editItem, reset, isInitialized]);

  useEffect(() => {
    if (editItem && !isInitialized) {
      prefillForm();
    }
  }, [editItem, prefillForm]);

  const handleSelect = (item: Option) => {
    if (!item.disabled) {
      setSelected(item.label);
      setValue("offer_status", item.value);
      setOpen(false);
    }
  };

  const pickImages = async (onChange: (val: string[]) => void) => {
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

        const currentImages = images || [];
        const updated = [...currentImages, ...selectedBase64];
        onChange(updated);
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

  const onSubmit = async (data: FormValues) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) throw new Error("Token not found");

      // FIX: Prepare images properly for API
      const processedImages = data.images.map((img) => {
        if (img.startsWith("data:image")) {
          return img; // new upload
        }
        // remove full base from existing
        return img.replace(`${API_BASE}/`, "").replace(/^\/+/, "");
      });

      const payload = {
        address: data.address,
        contact_no: data.contact_no,
        description: data.description,
        offer_status: data.offer_status,
        images: processedImages,
      };


      // FIX: Use correct endpoint based on Postman structure
      const endpoint = editItem?.id
        ? `${API_BASE}/api/offers/${editItem.id}`
        : `${API_BASE}/api/offers/`;

      const method = editItem?.id ? axios.patch : axios.post;
      
      await method(endpoint, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      Alert.alert(
        "Success",
        editItem?.id ? "Offer updated!" : "Offer created! Visible after admin approval."
      );
      router.replace("/offer");
    } catch (error: any) {
      console.error("❌ API Error:", error);
      // console.error("❌ API Response:", error.response?.data);
      Alert.alert(
        "Error",
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Something went wrong"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={22}
          color="#000"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>
          {editItem?.id ? "Edit Offer" : "Add Offer"}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.label}>Images</Text>
          <Controller
            control={control}
            name="images"
            render={({ field: { value, onChange } }) => (
              <>
                <TouchableOpacity
                  style={styles.uploadBox}
                  onPress={() => pickImages(onChange)}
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
                      <View
                        key={`image-${index}`}
                        style={styles.imageContainer}
                      >
                        <Image
                          source={{ uri }}
                          style={styles.previewImage}
                          contentFit="cover"
                          onError={(e) =>
                            console.log(`Image load error for ${uri}:`, e)
                          }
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

          <Text style={styles.label}>Address</Text>
          <Controller
            control={control}
            name="address"
            rules={{ required: "Address is required" }}
            render={({ field: { onChange, value } }) => (
              <>
                <TextInput
                  style={[styles.input, errors.address && styles.inputError]}
                  placeholder="Enter full address"
                  value={value}
                  onChangeText={onChange}
                />
                {errors.address && (
                  <Text style={styles.errorText}>{errors.address.message}</Text>
                )}
              </>
            )}
          />

          <Text style={styles.label}>Contact Number</Text>
          <Controller
            control={control}
            name="contact_no"
            rules={{
              required: "Contact number is required",
              pattern: {
                value: /^[0-9]{10}$/,
                message: "Please enter a valid 10-digit phone number",
              },
            }}
            render={({ field: { onChange, value } }) => (
              <>
                <TextInput
                  style={[styles.input, errors.contact_no && styles.inputError]}
                  placeholder="Ex. 9876543210"
                  keyboardType="phone-pad"
                  value={value}
                  onChangeText={onChange}
                  maxLength={10}
                />
                {errors.contact_no && (
                  <Text style={styles.errorText}>
                    {errors.contact_no.message}
                  </Text>
                )}
              </>
            )}
          />

          <Text style={styles.label}>Offer Status</Text>
          <Controller
            control={control}
            name="offer_status"
            rules={{ required: "Offer status is required" }}
            render={({ field }) => (
              <>
                <TouchableOpacity
                  style={[
                    styles.trigger,
                    errors.offer_status && styles.inputError,
                  ]}
                  onPress={() => setOpen(!open)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{ fontSize: 15, color: selected ? "#333" : "#999" }}
                  >
                    {selected || "Select status"}
                  </Text>
                  <Ionicons
                    name={open ? "chevron-up" : "chevron-down"}
                    size={20}
                    color="black"
                  />
                </TouchableOpacity>
                {errors.offer_status && (
                  <Text style={styles.errorText}>
                    {errors.offer_status.message}
                  </Text>
                )}
              </>
            )}
          />

          {open && (
            <View style={styles.dropdown}>
              {options.map((option) => (
                <TouchableOpacity
                  key={option.value}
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

          <Text style={styles.label}>Description</Text>
          <Controller
            control={control}
            name="description"
            rules={{
              required: "Description is required",
              minLength: {
                value: 10,
                message: "Description must be at least 10 characters",
              },
            }}
            render={({ field: { onChange, value } }) => (
              <>
                <TextInput
                  style={[
                    styles.input,
                    { height: 100, textAlignVertical: "top" },
                    errors.description && styles.inputError,
                  ]}
                  placeholder="Enter description (min. 10 characters)"
                  multiline
                  numberOfLines={4}
                  value={value}
                  onChangeText={onChange}
                />
                {errors.description && (
                  <Text style={styles.errorText}>
                    {errors.description.message}
                  </Text>
                )}
              </>
            )}
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              disabled={isSubmitting}
            >
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.postButton, isSubmitting && styles.disabledButton]}
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              <Text style={styles.postText}>
                {isSubmitting ? "Posting..." : editItem?.id ? "Update" : "Post"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
    color: "#000",
  },
  container: { flexGrow: 1, padding: 16 },
  label: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 6,
    color: "#222",
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 16,
    width: "100%",
    backgroundColor: "#fff",
  },
  inputError: {
    borderColor: "#ff3b30",
  },
  errorText: {
    color: "#ff3b30",
    fontSize: 12,
    marginTop: -12,
    marginBottom: 16,
  },
  uploadBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    borderStyle: "dashed",
    backgroundColor: "#fafafa",
  },
  uploadText: {
    marginTop: 6,
    fontSize: 14,
    color: "#2ABAFF",
    fontWeight: "500",
  },
  uploadSubText: { fontSize: 12, color: "#666", marginTop: 4 },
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
    backgroundColor: "#fff",
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    backgroundColor: "#fff",
    marginBottom: 16,
    zIndex: 1000,
  },
  option: { padding: 12 },
  optionText: { fontSize: 14, color: "#333" },
  disabled: { backgroundColor: "#f2f2f2" },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 20,
  },
  backButton: {
    borderWidth: 1,
    borderColor: "#2ABAFF",
    borderRadius: 10,
    paddingVertical: 14,
    flex: 1,
    marginRight: 8,
    alignItems: "center",
  },
  postButton: {
    backgroundColor: "#2ABAFF",
    borderRadius: 10,
    paddingVertical: 14,
    flex: 1,
    marginLeft: 8,
    alignItems: "center",
  },
  disabledButton: { backgroundColor: "#ccc" },
  backText: { color: "#2ABAFF", fontSize: 14, fontWeight: "600" },
  postText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  imageContainer: {
    position: "relative",
    marginRight: 8,
    marginBottom: 8,
  },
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
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  imagesScrollView: {
    marginTop: 10,
    marginBottom: 16,
  },
});

export default AddOfferForm;
