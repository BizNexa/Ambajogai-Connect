import React, { useState } from "react";
import { View, Text, Switch, StyleSheet, TouchableOpacity, Modal, Pressable } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/MaterialIcons";
import { Ionicons } from "@expo/vector-icons";

interface MenuItemProps {
  icon: React.ReactNode;
  title: string;
  onPress?: () => void;
}

const MenuItem: React.FC<MenuItemProps> = ({ icon, title, onPress }) => (
  <TouchableOpacity onPress={onPress} style={styles.menuItem}>
    <View style={styles.menuLeft}>
      {icon}
      <Text style={styles.menuText}>{title}</Text>
    </View>
    <Ionicons name="chevron-forward" size={20} color="#999" />
  </TouchableOpacity>
);
export default function SettingsScreen() {
  const [modalVisible, setModalVisible] = useState(false)

  const handleLogout = async () => {
    setModalVisible(true);
  }

  const confirmLogout = async () => {
    await AsyncStorage.removeItem("userToken");
    await AsyncStorage.removeItem("userInfo");
    setModalVisible(false);
    router.push("/login")
  }
  const [notifications, setNotifications] = useState(true);
  // const [darkMode, setDarkMode] = useState(true);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Notifications */}
        <View style={styles.row}>
          {/* <Ionicons name="cube-outline" size={22} color="#555" style={styles.icon} /> */}
          <Image source={require("assets/icons/box.svg")} style={{ width: 20, height: 20, }} />
          <Text style={styles.label}>Notifications</Text>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: "#ccc", true: "#4FC3F7" }}
            thumbColor="#fff"
          />
        </View>
        {/* <View style={styles.divider} /> */}

        {/* Dark Mode */}
        {/* <View style={styles.row}> */}
        {/* <Feather name="edit" size={22} color="#555" style={styles.icon} /> */}
        {/* <Image source={require("assets/icons/receipt-edit.png")} style={{width:20,height:20,}}/>
          <Text style={styles.label}>Dark mode</Text>
          <Switc
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{ false: "#ccc", true: "#4FC3F7" }}
            thumbColor="#fff"
          /> */}
        {/* </View> */}
        <View style={styles.divider} />
        <MenuItem
          icon={<Image source={require("assets/icons/receipt-edit.png")} style={{ width: 22, height: 22 }} />}
          title="Added by you"
          onPress={() => router.push("/addedByYou")}
        />
        <MenuItem
          icon={
            <Ionicons name="settings-outline" size={21} color={'#6F7384'} />}
          title="Change Password"
          onPress={() => router.push("/changePassword")}
        />

        {/* Logout */}
        <TouchableOpacity style={styles.row} onPress={handleLogout}>
          {/* <Feather name="log-out" size={22} color="#555" style={styles.icon} /> */}
          <Image source={require("assets/icons/logout.png")} style={{ width: 20, height: 20, }} />
          <Text style={styles.label}>Log out</Text>
        </TouchableOpacity>
        {/* Logout Confirmation Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Log out of your account?</Text>

              {/* Logout Button */}
              <Pressable style={styles.logoutButton} onPress={confirmLogout}>
                <Text style={styles.logoutText}>Log out</Text>
              </Pressable>

              {/* Divider */}
              <View style={styles.divider} />

              {/* Cancel Button */}
              <Pressable onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#B3E5FC", // light blue
    padding: 16,
  },
  card: {
    flex: 1, // ✅ Make card take full height
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    // paddingVertical: 10
  },
  icon: {
    marginRight: 12,
  },
  label: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    marginLeft: 10,
  },

  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)", // dark overlay
  },
  modalView: {
    width: "80%",
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    paddingVertical: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 15,
    textAlign: "center",
    color: "#111",
  },
  logoutButton: {
    paddingVertical: 10,
    alignItems: "center",
    width: "100%",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "500",
    color: "red",
  },
  divider: {
    width: "100%",
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#ccc",
    // marginBottom:10
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#555",
    paddingVertical: 4
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 12,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
});
