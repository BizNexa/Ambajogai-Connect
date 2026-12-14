import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  ActivityIndicator
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useSegments } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useForm, Controller } from "react-hook-form";
import { API_BASE } from "@/constants/api";
import { Touchable } from "react-native";
import { useContext } from "react";
import { UserContext } from "@/context/userContext";
export default function ProfileSettings() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();
  const { user: userContext, setUser: setUserContext } = useContext(UserContext);
  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      name: "",
      // password: "",
      email: "",
      // image: "",
    },
  });
  const [saveLoading, setSaveLoading] = useState(false);
  // Load profile data
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = await AsyncStorage.getItem("userToken");
        const response = await fetch(`${API_BASE}/api/user`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data) {
          const parsed = {
            avatar: `${API_BASE}/${data.profile_image}`,
            email: data.email,
            name: data.name,
            profile_image: ""
          };
          setUser(parsed);
          // preload values into form
          reset({
            name: parsed.name || "",
            // password: parsed.password || "",
            email: parsed.email || "",
            // image: parsed.image || ""
          });
        } else {
          router.replace("/");
        }
      } catch (error) {
        console.log("Error loading profile", error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [segments]);

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "We need access to your gallery");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
      base64: true
    });

    if (!result.canceled) {
      const selectedUri = result.assets[0].uri;
      const selectedBase64 = result.assets[0].base64;
      const selectedMimeType = result.assets[0].mimeType;
      const parsedBase64 = `data:${selectedMimeType};base64,${selectedBase64}`
      setUser((prev: any) => ({ ...prev, avatar: selectedUri, profile_image_base64: parsedBase64 }));
      // try {
      //   // const updatedUser = { ...user, avatar: selectedUri };
      //   await AsyncStorage.setItem("userInfo", JSON.stringify(updatedUser));
      // } catch (error) {
      //   console.log("Error saving avatar", error);
      // }
    }
  };

  // Save updated form
  const onSubmit = async (data: any) => {
    try {
      setSaveLoading(true);
      const updatedUser = {
        ...user,
        name: data.name
      };
      let userData;
      if (updatedUser.profile_image_base64) {
        userData = { name: data.name, profile_image: updatedUser.profile_image_base64 }
      } else {
        userData = { name: data.name }
      }
      const urlEncodedData = new URLSearchParams(userData);
      const token = await AsyncStorage.getItem("userToken");
      //update profile in server
      const updatedProfile = await fetch(`${API_BASE}/api/user/profile`, {
        method: "PATCH",
        headers: {
          'Content-Type': "application/x-www-form-urlencoded",
          Authorization: `Bearer ${token}`
        },
        body: urlEncodedData.toString(),
      });

      const updatedProfileData = await updatedProfile.json();
      let parsedProfileImage;
      if (updatedProfileData.profile_image === null) {
        parsedProfileImage = "";
      } else {
        parsedProfileImage = `${API_BASE}/${updatedProfileData.profile_image}`;
      }
      setUser({ ...updatedUser, profile_image_base64: null });
      setUserContext({
        ...userContext,
        user: {
          ...userContext.user,
          profile_image: `${API_BASE}/${updatedProfileData.user.profile_image}`,
          name: updatedProfileData.user.name
        }
      });
      console.log(`${API_BASE}/${updatedProfileData.user.profile_image}`)
      setSaveLoading(false);
      Alert.alert("✅ Success", "Profile updated");
    } catch (err) {
      Alert.alert("❌ Error", "Failed to save profile");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" color="#00BFFF" />
    </View>;

  return (
    <View style={styles.container}>
      {/* Header */}
      {
        saveLoading ?
          <View style={{ flex: 1, justifyContent: 'center', backgroundColor: "#FFFFFF" }}>
            <ActivityIndicator
              size="large"
              color="#00BFFF"
              style={{ marginTop: 20 }} />
          </View>
          :
          <View style={{ flex: 1 }}>

            <View style={styles.header}>
              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity onPress={handlePickImage}>
                  <Image
                    source={{
                      uri:
                        user?.profile_image_base64 ? user.profile_image_base64 : userContext.user.profile_image.length ? userContext.user.profile_image :
                          "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
                    }}
                    style={styles.profileImage}
                  />
                  <View style={styles.addIcon}>
                    <Ionicons name="camera" size={18} color="#fff" />
                  </View>
                </TouchableOpacity>
                <View>
                  <Text style={styles.name}>{userContext.user.name || "No Name"}</Text>
                  <Text style={styles.email}>{user?.email || "No Email"}</Text>
                </View>
              </View>

            </View>


            {/* Content */}
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <View style={styles.card}>
                {/* Editable fields */}
                <Controller
                  control={control}
                  name="name"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={styles.input}
                      placeholder="Name"
                      value={value}
                      onChangeText={onChange}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="email"
                  disabled={true}
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={{ ...styles.input, color: '#71797E' }}
                      editable={false}
                      placeholder="Email"
                      keyboardType="email-address"
                      value={value}
                      onChangeText={onChange}
                    />
                  )}
                />

                {/* <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={styles.input}
                placeholder="password"
                value={value}
                onChangeText={onChange}
              />
            )}
          /> */}
                <TouchableOpacity
                  onPress={handleSubmit(onSubmit)}
                  style={styles.saveBtn}
                >
                  <Text style={{ color: "#fff", fontWeight: "600" }}>Save</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
      }

    </View>
  );
}

// styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#B3E5FC" },
  header: {
    backgroundColor: "#29B6F6",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  profileImage: {
    width: 55,
    height: 55,
    borderRadius: 16,
    marginRight: 12,
  },
  name: { fontSize: 18, color: "#fff", fontWeight: "600" },
  email: { fontSize: 14, color: "#f0f0f0" },
  scrollContent: { flex: 1, padding: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    fontSize: 15,
    color: "#333",
    backgroundColor: "#f9f9f9",
  },
  saveBtn: {
    backgroundColor: "#29B6F6",
    padding: 14,
    alignItems: "center",
    borderRadius: 8,
    marginTop: 10,
  },
  addIcon: {
    position: "absolute",
    bottom: 0,
    right: 5,
    backgroundColor: "#29B6F6",
    borderRadius: 12,
    padding: 3,
    borderWidth: 2,
    borderColor: "#fff",
  },
});
