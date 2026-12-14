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
import { Controller, useForm } from "react-hook-form";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { API_BASE } from "@/constants/api";

interface FormValues {
  name: string;
  category: string;
  condition: string;
  city: string;
  contact_no: string;
  description: string;
  address: string; // Changed from state to address
  price: string;
  image: string[];
  created_at?: string;
}

// ✅ Enhanced validation schema
const schema = yup.object({
  name: yup.string().trim().required("Item title is required"),
  description: yup.string().trim().required("Description is required"),
  category: yup.string().trim().required("Category is required"),
  price: yup.string().required("Price is required"),
  city: yup.string().trim().required("City is required"),
  contact_no: yup
    .string()
    .matches(/^[0-9]{10}$/, "Contact number must be 10 digits")
    .required("Contact number is required"),
  condition: yup.string().required("Condition is required"),
});

export default function BuySellScreen() {
  const params = useLocalSearchParams();
  const [editItem, setEditItem] = useState<any>(null);
  const [uploadedImages, setUploadedImages] = useState<any[]>([]); // For tracking uploaded images in edit mode

  const {
    control,
    setValue,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      category: "",
      condition: "",
      city: "",
      contact_no: "",
      description: "",
      address: "", // Changed from state to address
      price: "",
      image: [],
      created_at: new Date().toISOString(),
    },
    resolver: yupResolver(schema) as any,
  });

  const images = watch("image");

  useEffect(() => {
    if (!params?.item) {
      setEditItem(null);
      setUploadedImages([]);
      return;
    }

    let parsedItem = null;
    try {
      parsedItem =
        typeof params.item === "string" ? JSON.parse(params.item) : params.item;
    } catch (e) {
      console.warn("❌ Failed to parse params.item:", e);
      setEditItem(null);
      return;
    }

    
    if (parsedItem) {
      setEditItem(parsedItem);

      let imageArray: string[] = [];
      const uploadedImagesArray: any[] = [];

      if (parsedItem.image) {
        if (Array.isArray(parsedItem.image)) {
          parsedItem.image.forEach((img: any) => {
            if (typeof img === 'string') {
              // If image is string URL
              imageArray.push(img.startsWith("http") ? img : `${API_BASE}/${img}`);
            } else if (img && typeof img === 'object') {
              // If image is object with images property (from Postman structure)
              const imageUrl = img.images ? 
                (img.images.startsWith("http") ? img.images : `${API_BASE}/${img.images}`) : 
                (img.startsWith("http") ? img : `${API_BASE}/${img}`);
              
              imageArray.push(imageUrl);
              uploadedImagesArray.push(img); // Keep original image object for reference
            }
          });
        } else if (typeof parsedItem.image === "string") {
          imageArray = [
            parsedItem.image.startsWith("http")
              ? parsedItem.image
              : `${API_BASE}/${parsedItem.image}`,
          ];
        }
      }

     
      setUploadedImages(uploadedImagesArray);

      reset({
        name: parsedItem.name || "",
        category: parsedItem.category || "",
        condition: parsedItem.condition || "",
        city: parsedItem.city || "",
        contact_no: parsedItem.contact_no || "",
        description: parsedItem.description || "",
        address: parsedItem.address || parsedItem.state || "", // Map state to address if needed
        price: parsedItem.price ? parsedItem.price.toString() : "",
        image: imageArray,
        created_at: parsedItem.created_at || new Date().toISOString(),
      });
    }
  }, [params?.item, reset]);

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
        // ✅ Convert all selected images to base64 format
        const selectedBase64 = result.assets.map((asset) => {
          const mime = asset.type || "image/jpeg";
          return `data:${mime};base64,${asset.base64}`;
        });

        const updated = [...currentImages, ...selectedBase64];

        if (onChange) onChange(updated);
        else setValue("image", updated, { shouldValidate: true });
      }
    } catch (error) {
      console.error("Image Picker Error:", error);
      Alert.alert("Error", "Failed to pick images. Please try again.");
    }
  };

  const removeImage = (index: number, currentImages: string[], onChange: (val: string[]) => void) => {
    const updated = currentImages.filter((_, i) => i !== index);
    onChange(updated);
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) {
        Alert.alert("Error", "Authentication token not found");
        return;
      }

      const formData = new FormData();
      
      // Append basic fields
      formData.append("name", data.name.trim());
      formData.append("address", data.address.trim());
      formData.append("city", data.city.trim());
      formData.append("contact_no", data.contact_no.trim());
      formData.append("description", data.description.trim());
      formData.append("category", data.category.trim());
      formData.append("price", data.price.trim());
      formData.append("condition", data.condition.trim());
      
      // Handle images - only upload new ones, keep existing ones in edit mode
      if (editItem?.id) {
        // In edit mode, only append new images (base64)
        data.image.forEach((img, index) => {
          if (img.startsWith('data:')) {
            // This is a new image (base64)
            formData.append(`image[${index}]`, img);
          }
        });
        
        // For existing images, they should already be on the server
        // The backend should handle keeping existing images
      } else {
        // In create mode, append all images
        data.image.forEach((base64, index) => {
          if (base64.startsWith('data:')) {
            formData.append(`image[${index}]`, base64);
          }
        });
      }

      let response;
      if (editItem?.id) {
        response = await axios.patch(`${API_BASE}/api/buy-sell/${editItem.id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      } else {
        response = await axios.post(`${API_BASE}/api/buy-sell`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      }

      // console.log("API Response:", response.data);

      Alert.alert(
        "✅ Success",
        editItem?.id ? "BuySell updated successfully!" : "BuySell created Visible after admin approval."
      );
      router.replace("/buySell");
    } catch (error: any) {
      console.error("API Error:", error);
      Alert.alert(
        "❌ Error",
        error.response?.data?.message || error.response?.data?.error || error.message || "Something went wrong"
      );
    }
  };

  return (
    <>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons
            name="arrow-back"
            size={24}
            color="#000"
            style={{ marginLeft: 12 }}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {editItem?.id ? "Edit Buy/Sell" : "Create Buy/Sell"}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >

          {/* Item title */}
          <Text style={styles.label}>Item title *</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Ex. What's trending now.."
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.name && (
            <Text style={styles.error}>{errors.name.message}</Text>
          )}

          {/* Image Upload */}
          <Text style={styles.label}>Images</Text>
          <Controller
            control={control}
            name="image"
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
                </TouchableOpacity>

                {/* ✅ Horizontal scroll of all selected images with remove option */}
                {value?.length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ marginTop: 10, marginBottom: 16 }}
                  >
                    {value.map((uri, index) => (
                      <View key={index} style={styles.imageContainer}>
                        <Image
                          source={{ uri }}
                          style={styles.previewImage}
                          resizeMode="cover"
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

          {/* Category */}
          <Text style={styles.label}>Category *</Text>
          <Controller
            control={control}
            name="category"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.category && styles.inputError]}
                placeholder="Ex. Electronics"
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.category && (
            <Text style={styles.error}>{errors.category.message}</Text>
          )}

          {/* Price */}
          <Text style={styles.label}>Price *</Text>
          <Controller
            control={control}
            name="price"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.price && styles.inputError]}
                placeholder="Ex. 100 or 99.99"
                value={value}
                onChangeText={onChange}
                keyboardType="decimal-pad"
              />
            )}
          />
          {errors.price && (
            <Text style={styles.error}>{errors.price.message}</Text>
          )}

          {/* City */}
          <Text style={styles.label}>City *</Text>
          <Controller
            control={control}
            name="city"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.city && styles.inputError]}
                placeholder="Ex. Mumbai"
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.city && (
            <Text style={styles.error}>{errors.city.message}</Text>
          )}

          {/* Address */}
          <Text style={styles.label}>Address</Text>
          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="Ex. Raipur, Bhatagao bus Stand"
                value={value}
                onChangeText={onChange}
              />
            )}
          />

          {/* Contact number */}
          <Text style={styles.label}>Contact number *</Text>
          <Controller
            control={control}
            name="contact_no"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.contact_no && styles.inputError]}
                placeholder="Ex. 9876543210"
                keyboardType="phone-pad"
                value={value}
                onChangeText={onChange}
                maxLength={10}
              />
            )}
          />
          {errors.contact_no && (
            <Text style={styles.error}>{errors.contact_no.message}</Text>
          )}

          {/* Description */}
          <Text style={styles.label}>Description *</Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[
                  styles.input,
                  { height: 100, textAlignVertical: "top" },
                  errors.description && styles.inputError,
                ]}
                placeholder="Ex. Brand new item..."
                multiline
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.description && (
            <Text style={styles.error}>{errors.description.message}</Text>
          )}

          {/* Condition */}
          <Text style={styles.label}>Condition *</Text>
          <Controller
            control={control}
            name="condition"
            render={({ field: { onChange, value } }) => (
              <View style={styles.radioGroup}>
                {["Old", "New"].map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={styles.radioButton}
                    onPress={() => onChange(option)}
                  >
                    <View
                      style={[
                        styles.radioCircle,
                        value === option && styles.radioSelected,
                      ]}
                    />
                    <Text style={styles.radioText}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          />
          {errors.condition && (
            <Text style={styles.error}>{errors.condition.message}</Text>
          )}

          {/* Buttons */}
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
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 15,
    marginBottom: 5,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    width: "100%",
  },
  inputError: {
    borderColor: "red",
  },
  uploadBox: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    height: 150,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  uploadText: {
    color: "#1e90ff",
    marginTop: 8,
    fontSize: 14,
    fontWeight: "500",
  },
  imageContainer: {
    position: "relative",
    marginRight: 8,
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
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
  radioGroup: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  radioButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 20,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#1e90ff",
    marginRight: 6,
  },
  radioSelected: {
    backgroundColor: "#1e90ff",
  },
  radioText: {
    fontSize: 14,
    color: "#333",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
  },
  backButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#1e90ff",
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 10,
    alignItems: "center",
  },
  postButton: {
    flex: 1,
    backgroundColor: "#1e90ff",
    paddingVertical: 12,
    borderRadius: 8,
    marginLeft: 10,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  backText: {
    fontSize: 16,
    color: "#1e90ff",
    fontWeight: "600",
  },
  postText: {
    fontSize: 16,
    color: "#fff",
    fontWeight: "600",
  },
  error: {
    fontSize: 12,
    color: "red",
    marginTop: 4,
    marginLeft: 4,
  },
});