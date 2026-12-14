import { API_BASE } from "@/constants/api";
import { router, useLocalSearchParams } from "expo-router";
import React, { FC, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import axios from "axios";

const API_RESET_PASSWORD = `${API_BASE.replace(/\/$/, "")}/api/password/reset`;

const ResetPasswordScreen: FC = () => {
  const { email, otp } = useLocalSearchParams(); // get from previous screen / background
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (!email || !otp) {
      Alert.alert("Error", "Email or OTP missing!");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(API_RESET_PASSWORD, {
        email,
        otp,
        password,
        confirmPassword,
      });

      Alert.alert("Success", "Password reset successfully!");
      router.push("/login"); // navigate to login screen
    } catch (error: any) {
      console.error(error.response || error.message);
      const message =
        error.response?.data?.message ||
        `Failed to reset password. Status: ${error.response?.status || "Network Error"}`;
      Alert.alert("Error", message);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => router.back();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack}>
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Reset Password</Text>
      <Text style={styles.subtitle}>
        Enter your new password below to reset your account password.
      </Text>

      {/* New Password Input */}
      <View style={[styles.inputWrapper, { borderWidth: 1, borderColor: "#ccc" }]}>
        <TextInput
          key={showPassword ? "text" : "password"}
          placeholder="New Password"
          placeholderTextColor="#999"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />
        <TouchableOpacity
          style={styles.iconWrapper}
          onPress={() => setShowPassword(!showPassword)}
        >
          <Icon
            name={showPassword ? "eye-outline" : "eye-off-outline"}
            size={20}
            color="#555"
          />
        </TouchableOpacity>
      </View>

      {/* Confirm Password Input */}
      <View style={[styles.inputWrapper, { borderWidth: 1, borderColor: "#ccc" }]}>
        <TextInput
          key={showConfirmPassword ? "text2" : "password2"}
          placeholder="Confirm Password"
          placeholderTextColor="#999"
          secureTextEntry={!showConfirmPassword}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          style={styles.input}
        />
        <TouchableOpacity
          style={styles.iconWrapper}
          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
        >
          <Icon
            name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
            size={20}
            color="#555"
          />
        </TouchableOpacity>
      </View>

      {/* Submit Button */}
      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.buttonText}>  Submitting...</Text>
          </>
        ) : (
          <Text style={styles.buttonText}>Submit</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, backgroundColor: "#fff" },
  header: { marginTop: 30, flexDirection: "row", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "700", textAlign: "center", marginTop: 50, color: "#2196F3" },
  subtitle: { fontSize: 14, color: "#555", textAlign: "center", marginTop: 10, paddingHorizontal: 20, lineHeight: 20 },
  inputWrapper: { marginTop: 15, backgroundColor: "#F5F9FF", borderRadius: 10, flexDirection: "row", alignItems: "center", paddingHorizontal: 15 },
  input: { flex: 1, fontSize: 16, color: "#000", paddingVertical: 14 },
  iconWrapper: { padding: 8 },
  button: { marginTop: 25, backgroundColor: "#03A9F4", paddingVertical: 14, borderRadius: 10, flexDirection: "row", justifyContent: "center", alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default ResetPasswordScreen;
