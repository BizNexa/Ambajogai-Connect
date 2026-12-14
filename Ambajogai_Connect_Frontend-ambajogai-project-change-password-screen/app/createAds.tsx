import React, { useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as yup from "yup";
import * as ImagePicker from "expo-image-picker";
import {
  RichEditor,
  RichToolbar,
  actions,
} from "react-native-pell-rich-editor";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE } from "@/constants/api";
import axios from "axios";
import { Formik } from "formik";

import * as FileSystem from "expo-file-system";

interface ImageItem {
  uri: string;
  base64: string;
}

interface FormValues {
  title: string;
  description: string;
  media_type: "" | "image" | "link";
  media_link: string;
  media_file: ImageItem[];
}

interface ParsedItem {
  id?: number;
  title?: string;
  city?: string;
  description?: string;
  media_type?: "" | "image" | "link";
  media_link?: string;
  media_link_full_url?: string,
  media_file: ImageItem[];
}

// ✅ Validation Schema
const schema = yup.object({
  title: yup
    .string()
    .trim()
    .min(3, "Item name must be at least 3 characters")
    .required("Item name is required"),
  description: yup.string().trim().required("Description is required"),
  media_link: yup.string().url().when("media_type", {
    is: "link",
    then: (schema) =>
      schema
        .required("Link is required")
        .matches(
          /^https?:\/\/(?:www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(?:\/[^#\s]*)?$/,
          "Enter a valid URL"
        ),
  }),
  media_file: yup.array().when("media_type", {
    is: "image",
    then: (schema) => schema.min(1, "Please select at least one image"),
  }),
  media_type: yup
    .mixed<"" | "image" | "link">()
    .oneOf(["", "image", "link"], "Please select upload type")
    .required("Upload type is required"),
});

const BuySellForm: React.FC = () => {
  const richText = useRef<RichEditor>(null);
  const { item } = useLocalSearchParams();
  const parsedItem: ParsedItem | null = item
    ? JSON.parse(item as string)
    : null;
  const normalizeMediaFiles = (mediaFiles: any[]): ImageItem[] => {
    if (!Array.isArray(mediaFiles)) return [];
    return mediaFiles.map((file) => ({
      uri: file.images?.startsWith("http")
        ? file.images
        : `${API_BASE}/${file.images}`, // full path for preview
      base64: "",
    }));
  };

  // ✅ Pick Image
  const pickImages = async (
    setFieldValue: (field: keyof FormValues, value: any) => void,
    currentImages: ImageItem[] = []
  ) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "We need access to your gallery!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const selectedImages: ImageItem[] = result.assets.map((asset) => ({
        uri: asset.uri,
        base64: "",
      }));

      // 🧠 Keep old + new images together
      setFieldValue("media_file", [...currentImages, ...selectedImages]);
      setFieldValue("media_link", "");
      setFieldValue("media_type", "image");
    }
  };

  const removeImage = (
    index: number,
    currentImages: ImageItem[],
    setFieldValue: (field: keyof FormValues, value: any) => void
  ) => {
    const updated = currentImages.filter((_, i) => i !== index);
    setFieldValue("media_file", updated);
  };
  // ✅ Insert Image into RichEditor
  const insertImage = async (
    setFieldValue: (field: keyof FormValues, value: any) => void
  ) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "We need access to your gallery!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const asset = result.assets[0];
      const base64 = `data:${asset.type || "image/jpeg"};base64,${asset.base64}`;
      richText.current?.insertImage(base64);

      const updatedHtml = await richText.current?.getContentHtml();
      setFieldValue("description", updatedHtml || "");
    }
  };

  // ✅ Submit function
  const onSubmit = async (values: FormValues) => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) throw new Error("No token found");

      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("media_type", values.media_type);

      // 🧩 Append new images only (skip ones already hosted)
      if (values.media_type === "image" && values.media_file.length > 0) {
        for (let index = 0; index < values.media_file.length; index++) {
          const img = values.media_file[index];
          if (img.uri.startsWith(`${API_BASE}/images/`)) continue; // skip existing

          const base64Data = await FileSystem.readAsStringAsync(img.uri, {
            encoding: FileSystem.EncodingType.Base64,
          });

          formData.append(
            `media_file[${index}]`,
            `data:image/jpeg;base64,${base64Data}`
          );
        }
      }
      else if (values.media_type === "link") {
        formData.append('media_link', values.media_link);
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      };

      const url = parsedItem?.id
        ? `${API_BASE}/api/news/${parsedItem.id}?_method=PATCH`
        : `${API_BASE}/api/news`;

      await axios.post(url, formData, config);
      
      Alert.alert("✅ Success", parsedItem?.id ? "News updated successfully!" : "News created! Visible after admin approval.");
      router.replace({ pathname: "/news", params: { refresh: "true" } });
    } catch (error: any) {
      console.error("❌ API Error:", error.response?.data || error.message);
      Alert.alert(
        "Error",
        error.response?.data?.message || "Something went wrong"
      );
    }
  };
  const initialValues: FormValues = {
    title: parsedItem?.title || "",
    description: parsedItem?.description || "",
    media_type: parsedItem?.media_type || "",
    media_link: parsedItem?.media_link_full_url || "",
    media_file: parsedItem?.media_file
      ? normalizeMediaFiles(parsedItem.media_file)
      : [],
  };
  return (
    <Formik<FormValues>
      initialValues={initialValues}
      validationSchema={schema}
      onSubmit={onSubmit}
      enableReinitialize
    >
      {({
        handleChange,
        handleSubmit,
        setFieldValue,
        values,
        errors,
        touched,
      }) => (
        <>
          {/* Header */}
          <View style={styles.header}>
            <Ionicons
              name="arrow-back"
              size={22}
              color="#000"
              onPress={() => router.back()}
            />
            <Text style={styles.headerTitle}>Add News</Text>
          </View>

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
          >
            <ScrollView contentContainerStyle={styles.container}>
              {/* Title */}
              <Text style={styles.label}>Headlines</Text>
              <TextInput
                placeholder="Ex. What's trending now.."
                style={styles.input}
                value={values.title}
                onChangeText={handleChange("title")}
              />
              {touched.title && errors.title && (
                <Text style={styles.errorText}>{errors.title}</Text>
              )}

              {/* Upload Type */}
              <Text style={styles.label}>Choose Upload Type</Text>
              <View style={styles.optionWrapper}>
                {(["image", "link"] as const).map((opt, index) => (
                  <View key={index}>
                    <TouchableOpacity

                      style={styles.optionItem}
                      onPress={() => {
                        setFieldValue("media_type", opt);
                        if (opt === "image") setFieldValue("media_link", "");
                        else setFieldValue("media_file", "");
                      }}
                    >
                      <Ionicons
                        name={
                          values.media_type === opt
                            ? "radio-button-on"
                            : "radio-button-off"
                        }
                        size={20}
                        color={values.media_type === opt ? "#2ABAFF" : "#777"}
                      />
                      <Text
                        style={[
                          styles.optionText,
                          {
                            color:
                              values.media_type === opt ? "#2ABAFF" : "#555",
                          },
                        ]}
                      >
                        {opt === "image" ? "Image" : "Link"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              {touched.media_type && errors.media_type && (
                <Text style={styles.errorText}>{errors.media_type}</Text>
              )}

              {/* Image Upload */}
              {values.media_type === "image" && (
                <>
                  <TouchableOpacity
                    style={styles.uploadBox}
                    onPress={() =>
                      pickImages(setFieldValue, values.media_file || [])
                    }
                  >
                    <Ionicons
                      name="cloud-upload-outline"
                      size={28}
                      color="#2ABAFF"
                    />
                    <Text style={styles.uploadText}>Upload media_file</Text>
                  </TouchableOpacity>

                  {values.media_file?.length > 0 && (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={{ marginTop: 10 }}
                    >
                      {values.media_file.map((img, index) => (
                        <>
                          <View
                            key={index}
                            style={{
                              position: "relative",
                              marginRight: 10
                            }}>
                            <Image
                              key={index}
                              source={{ uri: img.uri }}
                              style={{
                                width: 100,
                                height: 100,
                                marginRight: 8,
                                borderRadius: 8,
                                marginBottom: 130,
                              }}
                              resizeMode="cover"
                            />
                            <TouchableOpacity
                              style={styles.removeImageButton}
                              onPress={() =>
                                removeImage(
                                  index,
                                  values.media_file,
                                  setFieldValue
                                )
                              }
                            >
                              <Ionicons name="close" size={16} color="#fff" />
                            </TouchableOpacity>
                          </View>
                        </>
                      ))}
                    </ScrollView>
                  )}

                  {touched.media_file && errors.media_file && (
                    <Text style={styles.errorText}>
                      {errors.media_file as string}
                    </Text>
                  )}
                </>
              )}

              {/* Link Input */}
              {values.media_type === "link" && (
                <>
                  <Text style={styles.label}>Enter Link</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter media link"
                    value={item ? parsedItem?.media_link_full_url : values.media_link}
                    onChangeText={handleChange("media_link")}
                  />
                  {touched.media_link && errors.media_link && (
                    <Text style={styles.errorText}>{errors.media_link}</Text>
                  )}
                </>
              )}

              {/* Description */}
              <Text style={styles.label}>Description</Text>
              <RichEditor
                ref={richText}
                style={styles.richEditor}
                initialContentHTML={values.description}
                placeholder="Write your description here..."
                onChange={(text) => setFieldValue("description", text)}
              />

              <RichToolbar
                editor={richText}
                actions={[
                  actions.setBold,
                  actions.setItalic,
                  actions.setUnderline,
                  actions.insertBulletsList,
                  actions.insertOrderedList,
                  actions.insertLink,
                  "customImage",
                ]}
                iconMap={{
                  customImage: ({ tintColor }: { tintColor: any }) => (
                    <TouchableOpacity>
                      <Image
                        source={require("@/assets/images/home_news_img.png")}
                        style={{ width: 24, height: 24, tintColor }}
                      />
                    </TouchableOpacity>
                  ),
                }}
                onPressAddImage={() => insertImage(setFieldValue)}
                style={styles.richToolbar}
                onPress={(action: any) => {
                  if (action === "customImage") insertImage(setFieldValue);
                }}
              />

              {touched.description && errors.description && (
                <Text style={styles.errorText}>{errors.description}</Text>
              )}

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
                  onPress={handleSubmit as any}
                >
                  <Text style={styles.postText}>Post</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </>
      )}
    </Formik>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#fff", flexGrow: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  headerTitle: { fontSize: 18, fontWeight: "600", marginLeft: 12 },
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
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 140,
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
  backText: { color: "#2196F3", fontSize: 14, fontWeight: "600" },
  postText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  errorText: { color: "red", fontSize: 12, marginBottom: 10 },
  optionWrapper: { flexDirection: "row", marginVertical: 8 },
  optionItem: { flexDirection: "row", alignItems: "center", marginRight: 16 },
  optionText: { marginLeft: 6, fontSize: 16 },
  richEditor: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    minHeight: 150,
    marginBottom: 10,
    padding: 10,
  },
  richToolbar: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 16,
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
});

export default BuySellForm;
