// VerifyOTPScreen.tsx
import { Button, ButtonText } from "@/components/ui/button";
import { API_BASE } from "@/constants/api";
import { useLocalSearchParams, router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Alert,
} from "react-native";

const VerifyOTPScreen = () => {
  const params = useLocalSearchParams() as { email?: string; otp?: string };
  const email = params?.email;
  const initialOtp = params?.otp || "";

  const [otp, setOtp] = useState(initialOtp);

  useEffect(() => {
    if (initialOtp) {
      setTimeout(() => {
        Alert.alert("Test OTP (DEV ONLY)", `Your OTP is: ${initialOtp}`);
      }, 200);
    }
  }, [initialOtp]);

  const handleVerify = async () => {
    if (!otp) return Alert.alert("Error", "Please enter the OTP");

    // optional debug log
    console.log("Attempting verify with:", { email, otp });

    try {
      const res = await fetch(`${API_BASE}/api/password/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", data.message || "OTP verified");
        router.push({ pathname: "/resetPassword", params: { email, otp } });
      } else {
        Alert.alert("Error", data.message || "Invalid OTP");
      }
    } catch (err) {
      console.error("verify fetch error:", err);
      Alert.alert("Error", "Failed to connect to server");
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Verify OTP</Text>
      <Text style={styles.subtitle}>Enter the OTP sent to {email}</Text>

      <TextInput
        value={otp}
        onChangeText={setOtp}
        placeholder="Enter 6-digit OTP"
        keyboardType="numeric"
        style={styles.input}
      />

      <Button style={styles.continueButton} size="large" onPress={handleVerify}>
        <ButtonText style={styles.buttonText}>Verify OTP</ButtonText>
      </Button>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 80,
    color: "#2196F3",
  },
  subtitle: { textAlign: "center", color: "#555", marginVertical: 10 },
  input: {
    backgroundColor: "#F5F9FF",
    borderRadius: 10,
    padding: 14,
    marginTop: 20,
    fontSize: 16,
  },
  continueButton: {
    marginTop: 25,
    backgroundColor: "#03A9F4",
    paddingVertical: 20,
    borderRadius: 10,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default VerifyOTPScreen;
