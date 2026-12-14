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
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_CHANGE_PASSWORD = `${API_BASE.replace(/\/$/, "")}/api/change-password`;

export default function ChangePasswordScreen() {
    const { email, otp } = useLocalSearchParams(); // get from previous screen / background
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showNewPasswordConfirm, setShowNewPasswordConfirm] = useState(false);

    const [passwordMismatchWarning, setPasswordMismatchWarning] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!oldPassword.length || !newPassword.length || !newPasswordConfirm.length) {
            alert("Please enter all the fields.")
        }
        try {
            setLoading(true);
            const token = await AsyncStorage.getItem('userToken');
            const response = await axios.post(API_CHANGE_PASSWORD, {
                old_password: oldPassword,
                new_password: newPassword,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            Alert.alert("Success", "Password reset successfully!");
            router.push("/login"); // navigate to login screen
        } catch (error: any) {
            // console.error(error.response || error.message);
            const message =
                error.response?.data?.message ||
                `Failed to reset password. Status: ${error.response?.status || "Network Error"}`;
            Alert.alert("Error", message);
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => router.back();

    useEffect(() => {
        if (newPasswordConfirm === newPassword) {
            setPasswordMismatchWarning(false);
        } else {
            setPasswordMismatchWarning(true);
        }
    }, [newPasswordConfirm, newPassword]);
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack}>
                    <Icon name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
            </View>

            <Text style={styles.title}>Change Password</Text>
            <Text style={styles.subtitle}>
                Enter your old password and new password below to change your account password.
            </Text>

            {/* New Password Input */}
            <View style={[styles.inputWrapper, { borderWidth: 1, borderColor: "#ccc" }]}>
                <TextInput
                    key={showOldPassword ? "text" : "password"}
                    placeholder="Old Password"
                    placeholderTextColor="#999"
                    secureTextEntry={!showOldPassword}
                    value={oldPassword}
                    onChangeText={setOldPassword}
                    style={styles.input}
                />
                <TouchableOpacity
                    style={styles.iconWrapper}
                    onPress={() => setShowOldPassword(!showOldPassword)}
                >
                    <Icon
                        name={showOldPassword ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color="#555"
                    />
                </TouchableOpacity>
            </View>

            {/* Confirm Password Input */}
            <View style={[styles.inputWrapper, { borderWidth: 1, borderColor: passwordMismatchWarning ? "#D0342C" : "#ccc" }]}>
                <TextInput
                    key={showNewPassword ? "text2" : "password2"}
                    placeholder="New Password"
                    placeholderTextColor="#999"
                    secureTextEntry={!showNewPassword}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    style={styles.input}
                />
                <TouchableOpacity
                    style={styles.iconWrapper}
                    onPress={() => setShowNewPassword(!showNewPassword)}
                >
                    <Icon
                        name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color="#555"
                    />
                </TouchableOpacity>
            </View>

            {/* Confirm Password Input */}
            <View style={[styles.inputWrapper, { borderWidth: 1, borderColor: passwordMismatchWarning ? "#D0342C" : "#ccc" }]}>
                <TextInput
                    key={showNewPasswordConfirm ? "text3" : "password3"}
                    placeholder="Confirm New Password"
                    placeholderTextColor="#999"
                    secureTextEntry={!showNewPasswordConfirm}
                    value={newPasswordConfirm}
                    onChangeText={setNewPasswordConfirm}
                    style={styles.input}
                />
                <TouchableOpacity
                    style={styles.iconWrapper}
                    onPress={() => setShowNewPasswordConfirm(!showNewPasswordConfirm)}
                >
                    <Icon
                        name={showNewPasswordConfirm ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color="#555"
                    />
                </TouchableOpacity>
            </View>
            {
                passwordMismatchWarning &&
                <Text style={{ marginTop: 6, marginLeft: 2, fontWeight: 500, color: "#D0342C" }}>Passwords don't match</Text>
            }
            {/* Submit Button */}
            <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading} >
                {loading ? (
                    <>
                        <ActivityIndicator size="small" color="#fff" style={{ marginHorizontal: 4 }} />
                        <Text style={styles.buttonText}>Submitting...</Text>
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
