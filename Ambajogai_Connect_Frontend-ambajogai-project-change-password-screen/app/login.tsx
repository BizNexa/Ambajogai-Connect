import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Button, ButtonText } from "@/components/ui/button";
import { loginAPI } from "@/services/login";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  GoogleSignin,
  statusCodes,
  isSuccessResponse,
  isErrorWithCode
} from '@react-native-google-signin/google-signin';
import * as WebBrowser from "expo-web-browser";
import { API_BASE } from "@/constants/api";
import axios from "axios";
// import * as Google from "expo-auth-session/providers/google";
// import * as Facebook from "expo-auth-session/providers/facebook";
// import { ResponseType } from "expo-auth-session";
import { useContext } from "react";
import { UserContext } from "@/context/userContext";
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const { user: userContext, setUser: setUserContext } = useContext(UserContext)

  // 👇 Check token & auto-login
  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = await AsyncStorage.getItem("userToken");
      const userInfo = await AsyncStorage.getItem("userInfo");
      if (token !== null && userInfo) {
        router.replace("/(drawer)/(tabs)");
      } else {
        setIsChecking(false);
      }
    };
    checkLoginStatus();
  }, []);


  /* 
  * A redundant copy of below function is being used at signup.tsx  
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
  // const handleSocialLogin = async (provider: any, token: any) => {
  //   try {
  //     // You can call your backend here to verify token and create user
  //     // Example:
  //     // const result = await socialLoginAPI(provider, token);

  //     await AsyncStorage.setItem("userToken", token);
  //     await AsyncStorage.setItem("authProvider", provider);
  //     router.replace("/(drawer)/(tabs)");
  //   } catch (error) {
  //     console.log(error);
  //     alert("Social login failed");
  //   }
  // };

  const handleLogin = async () => {
    try {
      const result = await loginAPI(email, password);
      let parsedProfileImage;
      if (result.profile_image === null) {
        parsedProfileImage = "";
      } else {
        parsedProfileImage = `${API_BASE}/${result.profile_image}`;
      }
      setUserContext({
        user: {
          name: result.user.name,
          email: result.user.email,
          profile_image: parsedProfileImage,
          email_verified_at: result.user.email_verified_at,
          created_at: result.user.created_at,
          updated_at: result.user.updated_at,
        },
        token: result.user.token,
      });
      await AsyncStorage.setItem("userToken", result.token);
      await AsyncStorage.setItem("userInfo", JSON.stringify(result.user));
      router.replace("/(drawer)/(tabs)");
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert("Invalid Credentials");
      }
    }
  };

  if (isChecking) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color="#2ABAFF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} className="bg-background-0">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          <View style={styles.inner}>
            <Text style={styles.title} className="text-primary-500 font-roboto_bold text-[32px]">
              Sign In
            </Text>

            {/* ✅ Social Buttons */}

            {/* Divider
            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.orText} className="text-typography-950">Or</Text>
              <View style={styles.line} />
            </View> */}

            {/* Email Input */}
            <TextInput
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              className="bg-background-100 text-typography-700"
              placeholderTextColor={"#777"}
              keyboardType="email-address"
            />

            {/* Password Input */}
            <View style={styles.passwordContainer}>
              <TextInput
                placeholder="Password"
                value={password}
                secureTextEntry={!showPassword}
                onChangeText={setPassword}
                className="bg-background-100 text-typography-700"
                placeholderTextColor={"#777"}
                style={{ ...styles.input, marginBottom: 0, paddingRight: 50 }}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                <Ionicons name={showPassword ? "eye" : "eye-off"} size={20} color="#999" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={() => router.push("/forgotPassword")}>
              <Text style={styles.forgot}>Forgot Password?</Text>
            </TouchableOpacity>

            <Button size={"large"} onPress={handleLogin}>
              <ButtonText><Text>Sign In</Text></ButtonText>
            </Button>


            <Button className={"bg-[#eeecec] data-[hover=true]:bg-[#e9e8e8]  data-[active=true]:bg-[#eceaea]  border-[#eeecec]  data-[hover=true]:border-[#eeecec]  data-[active=true]:border-[#ebe9e9]  data-[disabled=true]:opacity-60"} style={{ marginTop: 12 }} size={"large"} onPress={signInWithGoogle}>
              <Image
                source={require("../assets/icons/_Google.png")}
                style={styles.socialIcon}
              />
              <ButtonText className="text-grey-500 data-[hover=true]:text-grey-600 data-[active=true]:text-grey-700">Sign In with Google</ButtonText>
            </Button>

            <Text style={styles.bottomText}>
              Don’t have account?{" "}
              <Text style={styles.signUp} onPress={() => router.push("/signup")}>Sign Up</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, margin: 20, borderRadius: 15, padding: 20, paddingTop: 150 },
  title: { textAlign: "center", marginBottom: 32 },
  socialRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15 },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    padding: 16,
    borderRadius: 10,
    flex: 1,
    marginHorizontal: 5,
  },
  socialText: { marginLeft: 8 },
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 15 },
  line: { flex: 1, height: 1, backgroundColor: "#ccc" },
  orText: { marginHorizontal: 8 },
  input: {
    borderRadius: 14,
    paddingVertical: 18,
    paddingLeft: 24,
    paddingRight: 24,
    fontSize: 16,
    marginBottom: 16,
  },
  socialIcon: { width: 24, height: 24 },
  passwordContainer: { position: "relative", marginBottom: 8 },
  eyeIcon: {
    paddingHorizontal: 15,
    position: "absolute",
    right: 0,
    top: "50%",
    transform: [{ translateY: -12 }],
  },
  forgot: { textAlign: "right", color: "#2ABAFF", marginBottom: 15, fontWeight: 500 },
  bottomText: { textAlign: "left", marginTop: 15, color: "#777", paddingLeft: 10 },
  signUp: { color: "#2ABAFF", fontWeight: "bold" },
});
