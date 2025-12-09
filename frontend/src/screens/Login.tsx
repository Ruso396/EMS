// src/screens/Login.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import Svg, { Path, Circle } from "react-native-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";


const personImg = require("../../assets/Laptop Person.png");
const loginTextImg = require("../../assets/LoginText2.png");

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

// Icons
const EmailIcon = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 6.5h18" stroke="#666" strokeWidth={1.4} strokeLinecap="round" />
    <Path d="M21 6.5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11" stroke="#666" strokeWidth={1.4} />
    <Path d="M21 6.5L12 13 3 6.5" stroke="#666" strokeWidth={1.4} />
  </Svg>
);

const LockIcon = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M5 11.5h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7z" stroke="#666" strokeWidth={1.4} />
    <Path d="M8 11.5V9a4 4 0 0 1 8 0v2.5" stroke="#666" strokeWidth={1.4} />
  </Svg>
);

const EyeIcon = ({ size = 18, open = false }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {open ? (
      <>
        <Path
          d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
          stroke="#666"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx="12" cy="12" r="3" fill="#666" />
      </>
    ) : (
      <>
        <Path
          d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"
          stroke="#666"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    )}
  </Svg>
);

const Login: React.FC = () => {
  const navigation = useNavigation<any>();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);

  const BASE_URL = "http://Enter_Your_IP/EMS-backend/";

  const toggleSecure = () => setSecure(!secure);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "All fields are required!");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        email: email.trim(),
        password,
      };

      console.log("LOGIN PAYLOAD =>", payload);

      const response = await axios.post(
        BASE_URL + "api/auth/login.php",
        payload,
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("LOGIN RESPONSE =>", response.data);

      const result = response.data;

      if (!result?.status) {
        Alert.alert("Login Failed", result.message || "Invalid credentials");
        return;
      }

      const user = result.user;

      Alert.alert("Success", "Login Successful!");

if (user.role === "employee") {
  try {
    await axios.post(
      BASE_URL + "api/attendance/attendance.php",
      {
        emp_id: user.emp_id,
        first_name: user.first_name,
        last_name: user.last_name,
      },
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.log("Attendance Failed:", err);
  }
}

// ⭐ FIX: STORE USER IN ASYNC STORAGE
await AsyncStorage.setItem("user", JSON.stringify(user));
console.log("USER SAVED =>", user);

setTimeout(() => {
  if (user.role === "admin") {
    navigation.navigate("AdminDashboard");
  } else {
    navigation.navigate("EmployeeDashboard");
  }
}, 700);

     
    } catch (error: any) {
      console.log("API ERROR:", error?.message || error);
      Alert.alert("Error", "Something went wrong while logging in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.select({ ios: "padding", android: undefined })}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.container}>
          <View style={styles.topBlue}>
            <Image source={loginTextImg} style={styles.title} resizeMode="contain" />
          </View>

          <View style={styles.personWrap}>
            <Image source={personImg} style={styles.personImg} resizeMode="contain" />
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputRow}>
              <View style={styles.iconBox}>
                <EmailIcon />
              </View>
              <TextInput
                style={styles.input}
                placeholder="email@gmail.com"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <Text style={[styles.label, { marginTop: 16 }]}>Password</Text>
            <View style={styles.inputRow}>
              <View style={styles.iconBox}>
                <LockIcon />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Enter password"
                placeholderTextColor="#999"
                secureTextEntry={secure}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity style={styles.eyeBox} onPress={toggleSecure}>
                <EyeIcon open={!secure} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.loginBtn, { opacity: loading ? 0.7 : 1 }]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginBtnText}>{loading ? "Please wait..." : "Login"}</Text>
            </TouchableOpacity>

          
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Login;

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8efeb",
    alignItems: "center",
  },
  topBlue: {
    position: "absolute",
    top: 0,
    width: SCREEN_W,
    height: SCREEN_H * 0.36,
    backgroundColor: "#172554",
    borderBottomLeftRadius: SCREEN_W * 0.5,
    borderBottomRightRadius: SCREEN_W * 0.5,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 22,
  },
  title: {
    marginTop: 73,
    width: 200,
    height: 60,
  },
  personWrap: {
    marginTop: SCREEN_H * 0.15,
    width: SCREEN_W,
    alignItems: "center",
  },
  personImg: {
    width: SCREEN_W * 0.55,
    height: SCREEN_W * 0.55,
    marginTop: SCREEN_H * 0.03,
  },
  form: {
    marginTop: 18,
    width: SCREEN_W * 0.94,
    paddingHorizontal: 12,
    paddingVertical: 20,
    alignItems: "center",
  },
  label: {
    alignSelf: "flex-start",
    color: "#7a6f6a",
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 6,
    marginBottom: 8,
  },
  inputRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#cfc7c3",
    borderRadius: 28,
    backgroundColor: "#fff",
    paddingHorizontal: 10,
    height: 54,
  },
  iconBox: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#333",
  },
  eyeBox: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  loginBtn: {
    marginTop: 26,
    width: SCREEN_W * 0.5,
    height: 46,
    borderRadius: 24,
    backgroundColor: "#172554",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  loginBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  footerWrap: {
    marginTop: 18,
    alignItems: "center",
  },
  footerSmall: {
    color: "#b8aaa1",
    marginBottom: 8,
  },
  signupText: {
    color: "#a2887b",
  },
  signupLink: {
    color: "#172554",
    fontWeight: "700",
  },
});
