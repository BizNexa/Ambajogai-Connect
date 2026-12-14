import React, { useState, useMemo, useCallback, useEffect } from "react";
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
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import * as yup from "yup";
import { API_BASE } from "@/constants/api";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Formik } from "formik";
import { useFocusEffect } from "@react-navigation/native";
import { getAllProperties } from "@/services/properties";

interface SelectedImage {
  uri: string;
  base64: string;
}

interface FormValues {
  title: string;
  properties_type: string;
  city: string;
  full_location: string;
  description: string;
  contact_no: string;
  image: SelectedImage[];
}

type Option = {
  label: string;
  value: string;
  disabled?: boolean;
};

const schema = yup.object({
  title: yup.string().trim().required("Title is required"),
  properties_type: yup.string().trim().required("Property type is required"),
  city: yup.string().trim().required("City is required"),
  full_location: yup.string().trim().required("Full location is required"),
  description: yup
    .string()
    .trim()
    .min(10, "At least 10 characters")
    .required("Description is required"),
  contact_no: yup
    .string()
    .trim()
    .matches(/^\d{10}$/, "Enter a valid 10-digit contact number")
    .required("Contact number is required"),
  image: yup
    .array()
    .of(
      yup.object({
        uri: yup.string().required(),
        base64: yup.string().nullable(),
      })
    )
    .min(1, "At least one image is required"),
});

const options: Option[] = [
  { label: "Land & Plot", value: "Land & Plot" },
  { label: "Flat & House", value: "Flat & House" },
  { label: "Rental", value: "Rental" },
];

const BuySellForm = () => {
  const params = useLocalSearchParams();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const editItem = useMemo(() => {
    if (params?.item) {
      try {
        return JSON.parse(params.item as any);
      } catch (err) {
        console.error("Failed to parse edit item:", err);
        return null;
      }
    }
    return null;
  }, [params?.item]);

  // Update selected dropdown on edit
  useEffect(() => {
    if (editItem?.properties_type) {
      setSelected(editItem.properties_type);
    }
  }, [editItem]);

  // ✅ Refresh jab bhi screen focus me aaye
  useFocusEffect(
    useCallback(() => {
      getAllProperties();
    }, [])
  );

  const initialValues: FormValues = {
    title: "",
    properties_type: "",
    city: "",
    full_location: "",
    description: "",
    image: [] as SelectedImage[],
    contact_no: "",
  };

  const pickImages = async (
    setFieldValue: (field: string, value: any) => void,
    currentImages: SelectedImage[]
  ): Promise<void> => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        base64: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        const newImages: SelectedImage[] = result.assets.map((asset) => {
          const base64 = asset.base64 ? "data:image/jpeg;base64," + asset.base64 : "";
          return {
            uri: asset.uri,
            base64: base64,
          };
        });
        
        // Combine existing images with new ones
        const updatedImages = [...currentImages, ...newImages];
        setFieldValue("image", updatedImages);
      }
    } catch (err) {
      console.error("Image pick error:", err);
      Alert.alert("Error", "Failed to pick images");
    }
  };

  const removeImage = (
    index: number,
    currentImages: SelectedImage[],
    setFieldValue: (field: keyof FormValues, value: any) => void
  ) => {
    const updated = currentImages.filter((_, i) => i !== index);
    setFieldValue("image", updated);
  };

  const handleSelect = (
    item: Option,
    setFieldValue: (field: string, value: any) => void
  ) => {
    if (!item.disabled) {
      setSelected(item.label);
      setFieldValue("properties_type", item.value); // Fixed: use item.value instead of item.label
      setOpen(false);
    }
  };

  const createFormData = (data: FormValues) => {
    const formData = new FormData();

    formData.append("title", data.title || "");
    formData.append("properties_type", data.properties_type || "");
    formData.append("city", data.city || "");
    formData.append("full_location", data.full_location || "");
    formData.append("description", data.description || "");
    formData.append("contact_no", data.contact_no || "");

      // Append base64 images (with prefix) directly to FormData
      if (data.image && data.image.length > 0) {
          data.image.forEach((img, index) => {
              if (img.base64) {
                  // Keep the prefix intact
                  formData.append(`image[${index}]`, img.base64);
              }
          });
      }

      return formData;
  };

  const onSubmit = async (data: FormValues) => {
    if (isSubmitting) return;
   
    setIsSubmitting(true);

    // try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) {
        Alert.alert("Error", "User not authenticated");
        setIsSubmitting(false);
        return;
      }

      const formData = createFormData(data);
      if (editItem?.id) {
        await axios.patch(`${API_BASE}/api/properties/${editItem.id}`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      } else {
       let propertyRes = await axios.post(`${API_BASE}/api/properties`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      }

      Alert.alert(
        "Success",
        editItem?.id ? "Property updated!" : "Property created! Visible after admin approval."
      );
      router.replace("/properties");
    // } catch (error: any) {
    //   console.error("API Error:", error);
      // Alert.alert(
      //   "Error",
      //   error.response?.data?.message || "Something went wrong"
      // );
    // } finally {
    //   setIsSubmitting(false);
    // }
  };

  const normalizedEditItem: FormValues = editItem
    ? {
        title: editItem.title || "",
        properties_type: editItem.properties_type || "",
        city: editItem.city || "",
        full_location: editItem.full_location || "",
        description: editItem.description || "",
        contact_no: editItem.contact_no || "",
        image: editItem.image
          ? Array.isArray(editItem.image)
            ? editItem.image.map((img: any) => {
                // Handle both string URLs and object formats
                if (typeof img === 'string') {
                  return {
                    uri: img.startsWith("http") ? img : `${API_BASE}/${img}`,
                    base64: "",
                  };
                } else if (img.images) {
                  // Handle the API response format from your screenshot
                  return {
                    uri: img.images.startsWith("http") ? img.images : `${API_BASE}/${img.images}`,
                    base64: "",
                  };
                } else {
                  return {
                    uri: img.uri || "",
                    base64: img.base64 || "",
                  };
                }
              })
            : []
          : [],
      }
    : initialValues;
  return (
    <>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back"
          size={22}
          color="#000"
          onPress={() => router.back()}
        />
        <Text style={styles.headerTitle}>
          {editItem?.id ? "Edit Property" : "Add Property"}
        </Text>
      </View>

      <Formik
        initialValues={normalizedEditItem}
        validationSchema={schema}
        onSubmit={onSubmit}
        enableReinitialize={true}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit,
          values,
          errors,
          touched,
          setFieldValue,
        }) => (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
          >
            <ScrollView
              contentContainerStyle={styles.container}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Title */}
              <Text style={styles.label}>Property Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex. What's trending now.."
                value={values.title}
                onChangeText={handleChange("title")}
                onBlur={handleBlur("title")}
              />
              {touched.title && errors.title && (
                <Text style={styles.error}>{errors.title}</Text>
              )}

              {/* Image */}
              <Text style={styles.label}>Images</Text>
              <TouchableOpacity
                style={styles.uploadBox}
                onPress={() => pickImages(setFieldValue, values.image)}
              >
                <Ionicons
                  name="cloud-upload-outline"
                  size={28}
                  color="#2ABAFF"
                />
                <Text style={styles.uploadText}>Upload Images</Text>
              </TouchableOpacity>

              {values.image?.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginTop: 10 }}
                >
                  {values.image.map((img, index) => (
                    <View key={index} style={styles.imageContainer}>
                      <Image
                        source={{ uri: img.uri }}
                        style={styles.previewImage}
                        contentFit="cover"
                      />
                      <TouchableOpacity
                        style={styles.removeImageButton}
                        onPress={() =>
                          removeImage(index, values.image, setFieldValue)
                        }
                      >
                        <Ionicons name="close" size={16} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}
              {touched.image && errors.image && (
                <Text style={styles.error}>{errors.image as string}</Text>
              )}

              {/* Property Type */}
              <Text style={styles.label}>Property Type</Text>
              <TouchableOpacity
                style={styles.trigger}
                onPress={() => setOpen(!open)}
                activeOpacity={0.8}
              >
                <Text
                  style={{ fontSize: 15, color: selected ? "#333" : "#999" }}
                >
                  {selected || values.properties_type || "Select option"}
                </Text>
                <Ionicons
                  name={open ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="black"
                />
              </TouchableOpacity>
              {open && (
                <View style={styles.dropdown}>
                  {options.map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.option,
                        option.disabled && styles.disabled,
                      ]}
                      onPress={() => handleSelect(option, setFieldValue)}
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
              {touched.properties_type && errors.properties_type && (
                <Text style={styles.error}>{errors.properties_type}</Text>
              )}

              {/* Full Location */}
              <Text style={styles.label}>Full Address</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter full address / location"
                value={values.full_location}
                onChangeText={handleChange("full_location")}
                onBlur={handleBlur("full_location")}
              />
              {touched.full_location && errors.full_location && (
                <Text style={styles.error}>{errors.full_location}</Text>
              )}

              {/* City */}
              <Text style={styles.label}>City</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter city"
                value={values.city}
                onChangeText={handleChange("city")}
                onBlur={handleBlur("city")}
              />
              {touched.city && errors.city && (
                <Text style={styles.error}>{errors.city}</Text>
              )}

              {/* Contact No */}
              <Text style={styles.label}>Contact No.</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex. 9876543210"
                keyboardType="numeric"
                value={values.contact_no}
                onChangeText={handleChange("contact_no")}
                onBlur={handleBlur("contact_no")}
                maxLength={10}
              />
              {touched.contact_no && errors.contact_no && (
                <Text style={styles.error}>{errors.contact_no}</Text>
              )}

              {/* Description */}
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[
                  styles.input,
                  { height: 100, textAlignVertical: "top" },
                ]}
                placeholder="Enter description"
                multiline
                value={values.description}
                onChangeText={handleChange("description")}
                onBlur={handleBlur("description")}
              />
              {touched.description && errors.description && (
                <Text style={styles.error}>{errors.description}</Text>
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
                  onPress={() => handleSubmit()}
                  disabled={isSubmitting}
                >
                  <Text style={styles.postText}>
                    {isSubmitting ? "Processing..." : (editItem?.id ? "Update" : "Post")}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </Formik>
    </>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#fff", flexGrow: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: { fontSize: 18, fontWeight: "600", marginLeft: 8 },
  label: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 6,
    color: "#000",
    marginTop: 10,
  },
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
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  uploadText: {
    marginTop: 6,
    fontSize: 14,
    color: "#2ABAFF",
    fontWeight: "500",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 20,
  },
  backButton: {
    borderWidth: 1,
    borderColor: "#2ABAFF",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flex: 1,
    marginRight: 8,
    alignItems: "center",
  },
  postButton: {
    backgroundColor: "#2ABAFF",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flex: 1,
    marginLeft: 8,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#ccc",
  },
  backText: { color: "#2ABAFF", fontSize: 14, fontWeight: "600" },
  postText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  error: { color: "red", fontSize: 12, marginBottom: 10, marginTop: -8 },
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
  imageContainer: {
    position: "relative",
    marginRight: 8,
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
});

export default BuySellForm;