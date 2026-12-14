import React, { useEffect, useState } from "react";
import { Drawer } from "expo-router/drawer";
import { Ionicons } from "@expo/vector-icons";

import { API_BASE } from "@/constants/api";
import {
  Image,
  TouchableOpacity,
  View,
  StyleSheet,
  Text,
  Share,
  ActivityIndicator,
  Linking,
} from "react-native";
import { useRouter } from "expo-router";
import { DrawerItemList, DrawerItem } from "@react-navigation/drawer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScrollView } from "react-native-gesture-handler";
import UserProvider from "@/context/userProvider";
import { useContext } from "react";
import { UserContext } from "@/context/userContext";
type User = {
  name: string;
  email: string;
  profile_image?: string;
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
};
export default function DrawerLayout() {
  const router = useRouter();
  // const [userName, setUserName] = useState<string | null>(null);
  const [user, setUser] = useState<User>({
    name: "",
    email: "",
    profile_image: "",
    email_verified_at: "",
    created_at: "",
    updated_at: "",
  });
  const [loading, setLoading] = useState(true);
  const { user: userContext, setUser: setUserContext } = useContext(UserContext)

  // 🔹 Fetch token and user info
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const stored = await AsyncStorage.getItem("userInfo");
        const token = await AsyncStorage.getItem("userToken");
        const response = await fetch(`${API_BASE}/api/user`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();
        if (stored) {
          const parsed = JSON.parse(stored);
          let parsedProfileImage;
          if (data.profile_image === null) {
            parsedProfileImage = "";
          } else {
            parsedProfileImage = `${API_BASE}/${data.profile_image}`;
          }
          setUser({ ...parsed, name: data.name, email: data.email, profile_image: parsedProfileImage });
          setUserContext({
            user: {
              name: data.name,
              email: data.email,
              profile_image: parsedProfileImage,
              email_verified_at: data.email_verified_at,
              created_at: data.created_at,
              updated_at: data.updated_at,
            },
            token: token!,
          });
        } else {
          router.replace("/login");
        }
      } catch (error) {
        console.log("Error loading profile", error);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);


  // 🔹 Function to open Share popup
  const onShare = async (message: string) => {
    try {
      await Share.share({ message });
    } catch (error) {
      console.log("Error sharing:", error);
    }
  };
  return (
    <Drawer
      drawerContent={(props) => (
        <View style={{ flex: 1 }}>
          <ScrollView style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}>
            {/* User Info Section */}
            <View style={styles.userContainer}>
              {loading ? (
                <ActivityIndicator size="small" color="#2ABAFF" />
              ) : (
                <>
                  {/* <Image source={user?.avatar} style={styles.avatar} /> */}
                  <Image
                    source={{
                      uri:
                        userContext.user.profile_image.length ? userContext.user.profile_image :
                          "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
                    }}
                    style={styles.avatar}
                  />
                  <Text style={styles.username}>{user?.name}</Text>
                </>
              )}
            </View>

            {/* Default Drawer Items */}
            <DrawerItemList {...props} />

            {/* Custom Items */}
            <DrawerItem
              label="Contact Us"
              icon={() => (
                <Image
                  source={require("/assets/icons/support.png")}
                  style={styles.drawerIcon}
                />
              )}
              onPress={() =>
                Linking.openURL(
                  "mailto:ambajogaiconnect@gmail.com"
                )
              }
            />
            <DrawerItem
              label="Share App"
              icon={() => (
                <Ionicons name="share-outline" size={24} color="#7F879E" />
              )}
              onPress={() =>
                onShare(
                  "Check out Ambajogai Connect app! https://play.google.com/store/apps/details?id=com.example.app"
                )
              }
            />
            <Text style={{ color: "#7F879E", fontWeight: 'bold', fontSize: 14, marginLeft: 10, marginTop: 8 }}>Follow us on</Text>
            <DrawerItem
              label="Facebook"
              icon={() => (
                <Image
                  source={require("/assets/icons/facebook.png")}
                  style={styles.drawerIcon}
                />
              )}
              onPress={() =>
                Linking.openURL(
                  "https://www.facebook.com/profile.php?id=61578592567680"
                )
              }
            />

            <DrawerItem
              label="Instagram"
              icon={() => (
                <Image
                  source={require("/assets/icons/instagram.png")}
                  style={styles.drawerIcon}
                />
              )}
              onPress={() =>
                Linking.openURL(
                  "https://www.instagram.com/ambajogaiconnect/"
                )

              }
            />

            <DrawerItem
              label="Youtube"
              icon={() => (
                <Image
                  source={require("assets/icons/youtube.png")}
                  style={styles.drawerIcon}
                />
              )}
              onPress={() =>
                Linking.openURL(
                  "https://www.youtube.com/@AmbajogaiConnect"
                )
              }
            />
          </ScrollView>
        </View>
      )}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: "#2ABAFF",
        drawerLabelStyle: { fontSize: 15 },
        drawerStyle: { width: 260, padding: 16 },
        headerStyle: {
          height: 70, // default ~90 hota hai, isko chota kar do
        },
        headerTitleContainerStyle: {
          marginTop: 0, // title ka top gap hata do
        },
        headerLeftContainerStyle: {
          marginBottom: 10, // hamburger ka gap
        },
        headerRightContainerStyle: {
          marginBottom: 25, // logo ka gap
          paddingTop: 0,
        },
        headerRight: () => (
          <>
            {/* <TouchableOpacity onPress={() => alert("Notifications clicked!")}>
              <Ionicons name="notifications-outline" size={30} color="#000" />
            </TouchableOpacity> */}
            <TouchableOpacity onPress={() => router.push("/")}>
              <Image
                source={require("/assets/images/splash-icon-t.png")}
                style={{ width: 120, height: 50, resizeMode: "contain" }}
              />
            </TouchableOpacity>
          </>
        ),
      }}
    >
      {/* Example Screens */}
      <Drawer.Screen
        name="(tabs)"
        options={{
          title: "Home",
          headerTitle: "",
          headerShown: true,
          drawerIcon: () => (
            <Ionicons name="home-outline" size={22} color="#7F879E" />
          ),
        }}
      />
      <Drawer.Screen
        name="createPost"
        options={{
          title: "Create Post",
          headerTitle: "",
          drawerIcon: () => (
            <Image
              source={require("/assets/icons/plus.png")}
              style={[styles.drawerIcon, { tintColor: "#7F879E" }]}
            />
          ),
        }}
      />

      <Drawer.Screen
        name="privacyPolicy"
        options={{
          title: "Privacy & Policy",
          headerTitle: "",
          drawerIcon: () => (
            <Image
              source={require("/assets/icons/insurance.png")}
              style={styles.drawerIcon}
            />
          ),
        }}
      />

      <Drawer.Screen
        name="termsAndCondition"
        options={{
          title: "Terms & Condition",
          headerTitle: "",
          drawerIcon: () => (
            <Image
              source={require("/assets/icons/terms-and-conditions.png")}
              style={styles.drawerIcon}
            />
          ),
        }}
      />
    </Drawer>

  );
}

const styles = StyleSheet.create({
  userContainer: {
    backgroundColor: "#f2f2f2",
    padding: 20,
    alignItems: "center",
    marginBottom: 10,
    borderRadius: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
  },
  username: {
    fontSize: 18,
    fontWeight: "bold",
  },
  drawerIcon: {
    width: 22,
    height: 22,
    resizeMode: "contain",
    tintColor: "#7F879E",
  },
});
