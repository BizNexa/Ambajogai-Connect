import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  // CheckBox,
} from "react-native";
import {
  GoogleSignin,
  statusCodes,
  isSuccessResponse,
  isErrorWithCode
} from '@react-native-google-signin/google-signin';
// import * as Facebook from 'expo-facebook';
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  Checkbox,
  CheckboxIcon,
  CheckboxIndicator,
} from "@/components/ui/checkbox";
import { CheckIcon } from "@/components/ui/icon";
import { Button, ButtonText } from "@/components/ui/button";
import { registerAPI } from "@/services/signup";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScrollView } from "react-native-gesture-handler";
import { API_BASE } from "@/constants/api";
import axios from "axios";


export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);

  /* 
  * A redundant copy of below function is being used at login.tsx  
  */
  const signInWithGoogle = async () => {
    try {
      GoogleSignin.configure({
        webClientId: "474980904289-g28t0pbln1emursmejj6hu1ng71jdstr.apps.googleusercontent.com",
      });

      // const token = await GoogleSignin.getTokens()
      // console.log("TOKENS", token);
      // await GoogleSignin.clearCachedAccessToken(token.accessToken);
      await GoogleSignin.hasPlayServices();
      if (GoogleSignin.hasPreviousSignIn()) {
        await GoogleSignin.revokeAccess();
        await GoogleSignin.signOut();
      }
      const response = await GoogleSignin.signIn();
     console.log(response.data)
      console.log(typeof response.data)
     if (isSuccessResponse(response)) {
        try {
          // const user = await fetch(`${API_BASE}/api/google-post`, {
          //   method: "POST",
          //   headers: {
          //     'Content-Type': "application/json",
          //     body: JSON.stringify(response.data),
          //   }
          // });
          const user = await axios.post(`${API_BASE}/api/google-post`, response.data, {
            headers: {
              'Content-Type': "application/json",
            }
          });
          const userData =  user.data
          if (userData?.token) {
            console.log("Logged in with google auth.")
            await AsyncStorage.setItem("userToken", userData.token);
            await AsyncStorage.setItem("userInfo", JSON.stringify(userData.user))
            router.push('/(drawer)/(tabs)');
          } else {
            alert("Signup failed.")
          }

        } catch (e) {
          alert("Sign up failed due to a problem at our side, please try again later.");
          console.log(e)
        }
      } else {
        alert("Sign in was cancelled.")
      }
    } catch (error) {
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.IN_PROGRESS:
            console.log("Signin already in progress")
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            console.log("Google play services not available")
            break;
          default:
            console.log(error);
        }
      } else {
        console.log(error);
      }
    }
  };
  const handleSignup = async () => {
    if (!agree) {
      alert("Please accept the Terms of Service and Privacy Policy");
      return;
    }
    try {
      setLoading(true);
      const result = await registerAPI(name, email, password);

      await AsyncStorage.setItem("userToken", result.token);
      await AsyncStorage.setItem("userInfo", JSON.stringify(result.user));

      alert("Account created successfully!");
      router.replace("/login");
    } catch (error) {
      +
        alert((error as Error).message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          showsVerticalScrollIndicator={false}>
          <View style={styles.inner}>
            <Text
              style={styles.title}
              className="text-primary-500 font-roboto_bold text-[32px]"
            >
              Sign Up
            </Text>

            {/* Social Buttons */}


            {/* Input Fields */}
            <TextInput
              placeholder="Name"
              value={name}
              onChangeText={setName}
              placeholderTextColor={"#777"}
              style={styles.input}
            />
            <TextInput
              placeholder="Email/Phone Number"
              value={email}
              onChangeText={setEmail}
              placeholderTextColor={"#777"}
              style={styles.input}
            />
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Password"
                value={password}
                secureTextEntry={!showPassword}
                onChangeText={setPassword}
                placeholderTextColor={"#777"}
                style={styles.passwordInput}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
              >
                <Ionicons
                  name={showPassword ? "eye" : "eye-off"}
                  size={20}
                  color="#999"
                />
              </TouchableOpacity>
            </View>

            {/* Terms & Privacy */}
            <View style={styles.termsRow}>
              {/* <CheckBox value={agree} onValueChange={setAgree} /> */}
              <Checkbox
                size="md"
                value="agree"
                isInvalid={false}
                isDisabled={false}
                onChange={(checked) => setAgree(checked)}
                isChecked={agree}
              >
                <CheckboxIndicator>
                  <CheckboxIcon as={CheckIcon} />
                </CheckboxIndicator>
              </Checkbox>
              <Text style={styles.termsText}>
                I agree to the <Text style={styles.link} onPress={() => router.push("/termCondition")}>Terms of Service</Text>{" "}
                and <Text style={styles.link} onPress={() => router.push("/privacyPolicy")}>Privacy Policy</Text>
              </Text>
            </View>

            {/* Create Account Button */}
            <Button className={"data-[disabled=true]:opacity-60"} size={"large"} onPress={handleSignup}
              isDisabled={!agree || loading}>
              {loading ? (
                <>
                  <ActivityIndicator />
                  <ButtonText>Creating...</ButtonText>
                </>
              ) : (
                <ButtonText>Create Account</ButtonText>
              )}
            </Button>
            {/* Divider */}
            {/* <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.orText}>Or</Text>
              <View style={styles.line} />
            </View> */}

            <Button className={"bg-[#eeecec] data-[hover=true]:bg-[#e9e8e8]  data-[active=true]:bg-[#eceaea]  border-[#eeecec]  data-[hover=true]:border-[#eeecec]  data-[active=true]:border-[#ebe9e9]  data-[disabled=true]:opacity-60"} style={{ marginTop: 12 }} size={"large"} onPress={signInWithGoogle}
              isDisabled={!agree || loading}>
              <Image
                source={require("../assets/icons/_Google.png")}
                style={styles.socialIcon}
              />
              <ButtonText className="text-grey-500 data-[hover=true]:text-grey-600 data-[active=true]:text-grey-700">Sign up with Google</ButtonText>
            </Button>
            {/* Sign In Link */}
            <Text style={styles.bottomText}>
              Do you have account?{" "}
              <Text style={styles.signIn} onPress={() => router.push("/login")}>
                Sign In
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#BFEAFF" },
  inner: {
    flex: 1,
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 15,
    padding: 20,
    paddingTop: 150,
  },
  title: {
    textAlign: "center",
    color: "#2ABAFF",
    marginBottom: 35,
  },
  subtitle: {
    textAlign: "center",
    color: "#777",
    fontSize: 14,
    marginVertical: 10,
  },
  socialRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 15,
  },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    padding: 16,
    borderRadius: 10,
    flex: 1,
    marginHorizontal: 5,
  },
  socialIcon: { width: 20, height: 20, resizeMode: "contain", marginRight: 8 },
  socialText: { marginLeft: 8 },

  divider: { flexDirection: "row", alignItems: "center", marginVertical: 15 },
  line: { flex: 1, height: 1, backgroundColor: "#ccc" },
  orText: { marginHorizontal: 8, color: "#777" },
  input: {
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
    paddingVertical: 18,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  passwordInput: { flex: 1, paddingVertical: 18, fontSize: 14 },
  eyeIcon: { padding: 5 },
  termsRow: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  termsText: { fontSize: 12, color: "#777", flexShrink: 1, marginLeft: 10 },
  link: { color: "#2ABAFF", textDecorationLine: "underline" },
  createBtn: {
    backgroundColor: "#2ABAFF",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  createText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  bottomText: { textAlign: "center", marginTop: 15, color: "#777" },
  signIn: { color: "#2ABAFF", fontWeight: "bold" },
});
