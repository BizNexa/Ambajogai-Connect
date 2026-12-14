import { router, Tabs } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,

} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useContext } from "react";
import { UserContext } from "@/context/userContext";
export default function TabLayout() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { user: userContext, setUser: setUserContext } = useContext(UserContext);
  const handleCloseProfilePress = () => {
    setShowProfile(false);
  };

  const handleLogout = () => {
    router.push("/login");
  };
  useEffect(() => {
    const loadUser = async () => {
      const stored = await AsyncStorage.getItem("userInfo");
      if (stored) {
        setUser(JSON.parse(stored));
      }
    };
    loadUser();
  }, []);
  return (
    <>
      <Tabs
        screenOptions={{
          header: () => <CustomNavbar />,
          tabBarStyle: {
            backgroundColor: "#ffffff",
            borderTopWidth: 0,
            elevation: 10,
            shadowColor: "#000",
            shadowOpacity: 0.1,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: -2 },
            height: 70,
            paddingBottom: 10,
          },
          tabBarActiveTintColor: "#2ABAFF",
          tabBarInactiveTintColor: "#000",
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
            marginBottom: 5,
          },
          tabBarIconStyle: {
            marginTop: 5,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="setting"
          options={{
            title: "Setting",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="settings-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: () => (
              <Image
                source={
                  userContext.user.profile_image.length
                    ? { uri: userContext.user.profile_image }
                    : {
                      uri: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
                    } // fallback dummy
                }
                style={styles.profileImage}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="news"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="jobs"
          options={{
            href: null,
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="properties"
          options={{
            href: null,
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="events"
          options={{
            href: null,
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="buySell"
          options={{
            href: null,
            headerShown: false,
          }}
        />
        <Tabs.Screen
          name="offer"
          options={{
            href: null,
            headerShown: false,
          }}
        />
      </Tabs>

      {/* Profile Menu */}
      <Modal
        visible={showProfile}
        transparent
        animationType="fade"
        onRequestClose={handleCloseProfilePress}
      >
        <Pressable
          style={styles.profileOverlay}
          onPress={() => setShowProfile(false)}
        >
          <View style={styles.dropdownMenus}>
            <Text>Profile</Text>
            <View></View>
            <Pressable onPress={handleLogout}>
              <Text>Logout</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>More Options</Text>

            {["Add News", "Add Event", "Offer", "Properties", "Add Jobs"].map(
              (item, index) => (
                <Pressable
                  key={index}
                  style={styles.modalOption}
                  onPress={() => {
                    setIsModalVisible(false);
                    alert(item + " clicked!");
                  }}
                >
                  <Text style={styles.modalOptionText}>{item}</Text>
                </Pressable>
              )
            )}

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Menu PopUp */}
      <Modal
        visible={isAddModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setIsAddModalVisible(false)}
      >
        <View style={stylesAdd.addModalOverlay}>
          <View style={stylesAdd.addModalContent}>
            <Text style={stylesAdd.addModalTitle}>Add Something</Text>

            {["Create Post", "Upload Photo", "Add Event"].map((item, index) => (
              <Pressable
                key={index}
                style={stylesAdd.addModalOption}
                onPress={() => {
                  setIsAddModalVisible(false);
                  alert(item + " clicked!");
                }}
              >
                <Text style={stylesAdd.addModalOptionText}>{item}</Text>
              </Pressable>
            ))}

            <TouchableOpacity
              style={stylesAdd.addCloseButton}
              onPress={() => setIsAddModalVisible(false)}
            >
              <Text style={stylesAdd.addCloseButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

function CustomNavbar() {
  return (
    <></>
  );
}

const styles = StyleSheet.create({
  header: {
    height: Platform.OS === "ios" ? 90 : 70,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 10,
  },
  logo: {
    width: 60,
    height: 60,
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconSpacing: {
    marginRight: 12,
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  container: {
    flexDirection: "row",
    borderRadius: 6,
    overflow: "hidden",
    marginVertical: 10,
    marginRight: 80,
  },
  latestBox: {
    backgroundColor: "#2BB8FD",
    paddingVertical: 6,
    paddingHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  latestText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  newsBox: {
    backgroundColor: "#000",
    paddingVertical: 6,
    paddingHorizontal: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  newsText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },
  // More Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  modalOption: {
    paddingVertical: 12,
  },
  modalOptionText: {
    fontSize: 16,
    color: "#333",
  },
  closeButton: {
    marginTop: 20,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#2ABAFF",
    borderRadius: 8,
  },
  closeButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  profileOverlay: {
    flex: 1,
    backgroundColor: "flex-start",
    alignItems: "flex-end",
    bottom: -670,
    right: 40,
    paddingTop: Platform.OS === "ios" ? 90 : 60,
  },
  wrapper: {
    position: "relative",
  },
  dropdownMenus: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 10,
    width: 80,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    width: 180,
    height: 40,
    backgroundColor: "#f1f1f1",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginRight: 10,
  },
  logoPlaceholder: {},
  search: {
    flexDirection: "row",
    alignItems: "center",
  },
  dropdown: {
    position: "absolute",
    top: 40, // just below the icon
    right: 0,
    width: 220,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
    elevation: 5,
    zIndex: 999,
  },
  item: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  blueDot: {
    position: "absolute",
    top: 10,
    right: 14,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#2ABAFF",
  },
});

const stylesAdd = StyleSheet.create({
  addButtonWrapper: {
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "100%",
  },
  addModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  addModalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  addModalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },
  addModalOption: {
    paddingVertical: 12,
  },
  addModalOptionText: {
    fontSize: 16,
    color: "#333",
  },
  addCloseButton: {
    marginTop: 20,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#2ABAFF",
    borderRadius: 8,
  },
  addCloseButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
