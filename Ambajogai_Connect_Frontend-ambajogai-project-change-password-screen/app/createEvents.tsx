import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import * as ImagePicker from "expo-image-picker";
import { API_BASE } from "@/constants/api";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";

type Option = {
  label: string;
  value: string;
  disabled?: boolean;
};

interface FormValues {
  title: string;
  city: string;
  description: string;
  type: string;
  date: string;
  images: string[];
  link: string;
}

const AddEventForm = () => {
  const params = useLocalSearchParams();
  const editItem = params?.item ? JSON.parse(params.item as string) : null;
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [eventData, setEventData] = useState<any>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<string[]>([]);

  const options: Option[] = [
    { label: "Live", value: "live" },
    { label: "Offline", value: "offline" },
  ];

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
      city: "",
      description: "",
      type: "",
      date: "",
      images: [],
      link: "",
    },
  });

  useEffect(() => {
    if (!params?.item) return;

    try {
      const parsed = typeof params.item === "string" ? JSON.parse(params.item) : params.item;

      if (parsed) {
        setEventData(parsed);

        let prefilledImages: string[] = [];

        if (parsed.image && Array.isArray(parsed.image) && parsed.image.length > 0) {
          prefilledImages = parsed.image
            .map((imgObj: any) =>
              imgObj.image
                ? imgObj.image.startsWith("http")
                  ? imgObj.image
                  : `${API_BASE}/${imgObj.image}`
                : ""
            )
            .filter(Boolean);
        } else if (parsed.media_file && Array.isArray(parsed.media_file)) {
          prefilledImages = parsed.media_file.map((imgObj: any) =>
            imgObj.url.startsWith("http") ? imgObj.url : `${API_BASE}/${imgObj.url}`
          );
        }

        setExistingImages(prefilledImages);

        const formattedDate = parsed.date ? parsed.date.replace(/-/g, ":") : "";

        reset({
          title: parsed.title || "",
          city: parsed.city || "",
          description: parsed.description || "",
          type: parsed.type || "",
          images: prefilledImages,
          date: formattedDate,
          link: parsed.full_link || "",
        });

        setSelected(parsed.type || "");
      }
    } catch (e) {
      console.warn("❌ Failed to parse params.item:", e);
    }
  }, [params?.item, reset]);

  const pickImages = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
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

        const updatedNewImages = [...newImages, ...selectedBase64];
        setNewImages(updatedNewImages);
        const allImages = [...existingImages, ...updatedNewImages];
        setValue("images", allImages);
      }
    } catch (error) {
      console.error("Image Picker Error:", error);
      Alert.alert("Error", "Failed to pick images. Please try again.");
    }
  };

  const removeImage = (index: number, isExisting: boolean) => {
    if (isExisting) {
      const updatedExisting = existingImages.filter((_, i) => i !== index);
      setExistingImages(updatedExisting);
      setValue("images", [...updatedExisting, ...newImages]);
    } else {
      const updatedNew = newImages.filter((_, i) => i !== index);
      setNewImages(updatedNew);
      setValue("images", [...existingImages, ...updatedNew]);
    }
  };

  const handleSelect = (item: Option) => {
    if (!item.disabled) {
      setSelected(item.label);
      setValue("type", item.value);
      setOpen(false);
    }
  };

  const onSubmit = async (data: FormValues) => {
    if (!data.title || !data.city || !data.description || !data.type || !data.date || !data.link) {
      Alert.alert("Error", "Please fill all fields before submitting.");
      return;
    }

    if (existingImages.length + newImages.length === 0) {
      Alert.alert("Error", "Please upload at least one image.");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("userToken");

      const imagePayload = [
        ...existingImages.map((img) => (img.startsWith("data:image") ? "" : img)).filter(Boolean),
        ...newImages,
      ];

      const payload = {
        title: data.title,
        city: data.city,
        description: data.description,
        type: data.type,
        image: imagePayload,
        date: data.date,
        link: data.link,
      };

      let response;
      if (eventData?.id) {
        response = await axios.patch(`${API_BASE}/api/events/${eventData.id}`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      } else {
        response = await axios.post(`${API_BASE}/api/events`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
      }

      Alert.alert("Success", eventData?.id ? "Event updated!" : "Event created! Visible after admin approval.");
      router.replace("/events");
    } catch (error: any) {
      console.error("❌ API Error:", error.response?.data || error.message);
      Alert.alert("Error", error.response?.data?.message || "Something went wrong");
    }
  };

  const parseDate = (dateStr: string) => {
    if (!dateStr) return new Date();
    const separator = dateStr.includes(":") ? ":" : "-";
    const [day, month, year] = dateStr.split(separator).map(Number);
    return new Date(year, month - 1, day);
  };

  const formatDate = (date: Date) => {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const allDisplayImages = [...existingImages, ...newImages];

  return (
    <>
      <View style={styles.header}>
        <Ionicons name="arrow-back" size={22} color="#000" onPress={() => router.back()} />
        <Text style={styles.headerTitle}>{eventData?.id ? "Edit Event" : "Add Event"}</Text>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* Event Name */}
          <Text style={styles.label}>Event Name</Text>
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, value } }) => (
              <TextInput placeholder="Ex. Welcome to world" style={styles.input} value={value} onChangeText={onChange} />
            )}
          />

          {/* Upload Image */}
          <Text style={styles.label}>Images</Text>
          <TouchableOpacity style={styles.uploadBox} onPress={pickImages}>
            <Ionicons name="cloud-upload-outline" size={28} color="#2ABAFF" />
            <Text style={styles.uploadText}>Upload Images</Text>
          </TouchableOpacity>

          {allDisplayImages.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginBottom: 16 }}>
              {allDisplayImages.map((uri, index) => {
                const isExisting = index < existingImages.length;
                return (
                  <View key={index} style={styles.imageContainer}>
                    <Image source={{ uri }} style={styles.previewImage} resizeMode="cover" />
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => removeImage(isExisting ? index : index - existingImages.length, isExisting)}
                    >
                      <Ionicons name="close" size={16} color="#fff" />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </ScrollView>
          )}

          {/* Event Link */}
          <Text style={styles.label}>Event Link</Text>
          <Controller
            control={control}
            name="link"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="https://www.youtube.com/watch?v=0Yp15cxfrfo"
                value={value}
                onChangeText={onChange}
              />
            )}
          />

          {/* Event Type */}
          <Text style={styles.label}>Event Type</Text>
          <TouchableOpacity style={styles.trigger} onPress={() => setOpen(!open)} activeOpacity={0.8}>
            <Text style={{ fontSize: 15, color: selected ? "#333" : "#999" }}>
              {selected || "Select option"}
            </Text>
            <Ionicons name={open ? "chevron-up" : "chevron-down"} size={20} color="black" />
          </TouchableOpacity>

          {open && (
            <View style={styles.dropdown}>
              {options.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.option, option.disabled && styles.disabled]}
                  onPress={() => handleSelect(option)}
                  disabled={!!option.disabled}
                >
                  <Text style={[styles.optionText, option.disabled && { color: "#aaa" }]}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* City */}
          <Text style={styles.label}>City Name</Text>
          <Controller
            control={control}
            name="city"
            render={({ field: { onChange, value } }) => (
              <TextInput placeholder="Ex. Kozba" style={styles.input} value={value} onChangeText={onChange} />
            )}
          />

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, { height: 100, textAlignVertical: "top" }]}
                placeholder="Ex. Description..."
                multiline
                value={value}
                onChangeText={onChange}
              />
            )}
          />

          {/* Date */}
          <Text style={styles.label}>Date</Text>
          <Controller
            control={control}
            name="date"
            render={({ field: { onChange, value } }) => (
              <>
                <TouchableOpacity style={styles.input} onPress={() => setShowPicker(true)}>
                  <Text>{value ? value : "Ex. 10-02-2025"}</Text>
                </TouchableOpacity>
                {showPicker && (
                  <DateTimePicker
                    value={value ? parseDate(value) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowPicker(false);
                      if (event.type === "set" && selectedDate) {
                        const formatted = formatDate(selectedDate);
                        onChange(formatted);
                      }
                    }}
                  />
                )}
              </>
            )}
          />

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.postButton} onPress={handleSubmit(onSubmit)}>
              <Text style={styles.postText}>{eventData?.id ? "Update" : "Post"}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#fff", flexGrow: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },
  headerTitle: { fontSize: 18, fontWeight: "600", marginLeft: 8 },
  label: { fontSize: 14, fontWeight: "500", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  uploadBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    height: 150,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  uploadText: { marginTop: 6, color: "#2ABAFF" },
  buttonRow: { flexDirection: "row", marginTop: 20 },
  backButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#2ABAFF",
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
    alignItems: "center",
  },
  postButton: {
    flex: 1,
    backgroundColor: "#2ABAFF",
    borderRadius: 8,
    padding: 12,
    marginLeft: 8,
    alignItems: "center",
  },
  backText: { color: "#2ABAFF", fontWeight: "600" },
  postText: { color: "#fff", fontWeight: "600" },
  trigger: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#fff",
    marginBottom: 12,
  },
  option: { padding: 12 },
  optionText: { fontSize: 14, color: "#333" },
  disabled: { backgroundColor: "#f2f2f2" },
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

export default AddEventForm;
