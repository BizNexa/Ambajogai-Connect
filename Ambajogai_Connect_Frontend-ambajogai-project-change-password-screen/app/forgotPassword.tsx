// ForgetPasswordScreen.tsx
import { Button, ButtonText } from "@/components/ui/button";
import { API_BASE } from "@/constants/api";
import { router } from "expo-router";
import React, { FC, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";

const ForgetPasswordScreen: FC = () => {
  const [email, setEmail] = useState("");

  const handleBack = () => router.back();

  const handleClick = async () => {
    if (!email) return Alert.alert("Error", "Please enter your email");

    try {
      const res = await fetch(`${API_BASE}/api/password/forgot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        // === HERE: show OTP in alert if backend returned it ===
        if (data.otp) {
          Alert.alert("Test OTP", `Your OTP: ${data.otp}`);
          // navigate and pass otp so verify screen can prefill (optional)
          router.push({ pathname: "/otp", params: { email, otp: data.otp } });
        } else {
          Alert.alert("Success", data.message || "OTP sent");
          router.push({ pathname: "/otp", params: { email } });
        }
      } else {
        Alert.alert("Error", data.message || "Something went wrong");
      }
    } catch (err) {
      Alert.alert("Error", "Unable to connect to server");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack}>
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Forget Password</Text>
      <Text style={styles.subtitle}>
        Enter your registered email to receive an OTP for password reset.
      </Text>

      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email ID"
        placeholderTextColor="#999"
        style={styles.input}
      />

      <Button style={styles.continueButton} size="large" onPress={handleClick}>
        <ButtonText style={styles.buttonText}>Send OTP</ButtonText>
      </Button>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 20 },
  header: { flexDirection: "row", alignItems: "center", marginTop: 30 },
  title: { fontSize: 22, fontWeight: "700", textAlign: "center", marginTop: 100, color: "#2196F3" },
  subtitle: { fontSize: 14, color: "#555", textAlign: "center", marginTop: 10, paddingHorizontal: 20 },
  input: { marginTop: 30, backgroundColor: "#F5F9FF", borderRadius: 10, padding: 14, fontSize: 16, color: "#000" },
  continueButton: { marginTop: 25, backgroundColor: "#03A9F4", paddingVertical: 14, borderRadius: 10 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default ForgetPasswordScreen;
