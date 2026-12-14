import { Image } from "expo-image";
import { router } from "expo-router";
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";

interface UserInfoItem {
  label:string;
  route:any;
}
const AboutYouScreen: React.FC = () => {
    const handleBack = () => {
        router.back()
    }
const userInfo : UserInfoItem[] = [
  { label: "Roshni chandra", route: "/add" },
  { label: "+91 67654 67654", route: "/add" },
  { label: "roshni@gmail.com", route: "/add" },
  { label: "Raipur, Chhattisgarh", route: "/add" },
];
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Icon name="arrow-back" size={24} style={{marginLeft:10}} color="#000" onPress={handleBack}/>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About you</Text>
      </View>

      {/* Card */}
      <View style={styles.card}>
        {userInfo.map((item, index) => (
          <View key={index} style={styles.row}>
            <Text style={styles.text}>{item.label}</Text>
            <TouchableOpacity onPress={() => router.push(item.route)}>
              {/* <Icon name="edit" size={20} color="#444" /> */}
              <Image source = {require("assets/icons/Frame2.png")} style={styles.icon}/>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
};

export default AboutYouScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#9393931A",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    backgroundColor:"#fff",
    paddingVertical:20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 10,
    color: "#000",
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    marginTop: 10,
    borderWidth:0.5,
    borderColor:"#ccc",
    width:"100%",
    flex:1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    marginBottom: 20, // 👈 adds gap between fields
    backgroundColor: "#f4f8fc",
    borderRadius: 6,
    paddingHorizontal: 10,
    borderWidth: 0.6,
    borderColor: "#ccc",
    marginTop:10,
  },
  text: {
    fontSize: 15,
    color: "#6F7384",
    flex: 1,
  },
  icon :  {
    width: 25,
    height: 25,
  }
});
