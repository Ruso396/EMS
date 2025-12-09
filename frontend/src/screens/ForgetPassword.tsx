// src/screens/ForgetPassword.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import API from "../utils/api";

type FormState = {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
};

const ForgetPassword: React.FC = () => {
  const navigation = useNavigation();
  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState<FormState>({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (key: keyof FormState, value: string) => {
    setFormData((p) => ({ ...p, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validateStep = (): boolean => {
    const tempErrors: Partial<Record<keyof FormState, string>> = {};

    if (step === 1) {
      if (!formData.email) tempErrors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(formData.email)) tempErrors.email = "Invalid email format";
    } else if (step === 2) {
      if (!formData.otp) tempErrors.otp = "OTP is required";
      else if (!/^\d{4,6}$/.test(formData.otp)) tempErrors.otp = "OTP must be 4-6 digits";
    } else if (step === 3) {
      if (!formData.newPassword) tempErrors.newPassword = "New password is required";
      else if (formData.newPassword.length < 6) tempErrors.newPassword = "Password must be at least 6 characters";
      if (formData.newPassword !== formData.confirmPassword) tempErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleNext = async () => {
    if (!validateStep()) return;
    setLoading(true);

    try {
      let res;
      let data;

      if (step === 1) {
        // Request OTP
        // Endpoint: /api/forgetpassword/request_reset.php
        res = await API.post("/api/forgetpassword/request_reset.php", { email: formData.email });
        data = res.data;
        if (data?.status) {
          Alert.alert("Success", "OTP sent to your email");
          setStep(2);
        } else {
          Alert.alert("Error", String(data?.message ?? "Failed to send OTP"));
        }
      } else if (step === 2) {
        // Verify OTP
        res = await API.post("/api/forgetpassword/verify_otp.php", {
          email: formData.email,
          otp: formData.otp,
        });
        data = res.data;
        if (data?.status) {
          Alert.alert("Success", "OTP verified");
          setStep(3);
        } else {
          Alert.alert("Error", String(data?.message ?? "OTP verification failed"));
        }
      } else if (step === 3) {
        // Reset password
        res = await API.post("/api/forgetpassword/reset_password.php", {
          email: formData.email,
          new_password: formData.newPassword,
          confirm_password: formData.confirmPassword,
        });
        data = res.data;
        if (data?.status) {
          Alert.alert("Success", "Password reset successful");
          setFormData({ email: "", otp: "", newPassword: "", confirmPassword: "" });
          // navigate to login/home — change 'Login' to your app's login route name if different
          // @ts-ignore
          navigation.navigate("Login");
        } else {
          Alert.alert("Error", String(data?.message ?? "Reset failed"));
        }
      }
    } catch (err: any) {
      console.error("ForgetPassword error:", err);
      Alert.alert("Server error", err?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    if (step === 1) {
      return (
        <>
          <TextInput
            value={formData.email}
            onChangeText={(t) => handleChange("email", t)}
            placeholder="Enter your email"
            placeholderTextColor="#bcd4ff"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
        </>
      );
    }

    if (step === 2) {
      return (
        <>
          <TextInput
            value={formData.otp}
            onChangeText={(t) => handleChange("otp", t)}
            placeholder="Enter OTP"
            placeholderTextColor="#bcd4ff"
            keyboardType="number-pad"
            style={styles.input}
          />
          {errors.otp ? <Text style={styles.errorText}>{errors.otp}</Text> : null}
        </>
      );
    }

    // step 3
    return (
      <>
        <TextInput
          value={formData.newPassword}
          onChangeText={(t) => handleChange("newPassword", t)}
          placeholder="Enter New Password"
          placeholderTextColor="#bcd4ff"
          secureTextEntry
          style={styles.input}
        />
        {errors.newPassword ? <Text style={styles.errorText}>{errors.newPassword}</Text> : null}

        <TextInput
          value={formData.confirmPassword}
          onChangeText={(t) => handleChange("confirmPassword", t)}
          placeholder="Confirm New Password"
          placeholderTextColor="#bcd4ff"
          secureTextEntry
          style={styles.input}
        />
        {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword}</Text> : null}
      </>
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.select({ ios: "padding", android: undefined })}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>Forget Password</Text>

          <View style={styles.stepIndicator}>
            <View style={[styles.stepDot, step >= 1 ? styles.stepDotActive : {}]} />
            <View style={[styles.stepLine]} />
            <View style={[styles.stepDot, step >= 2 ? styles.stepDotActive : {}]} />
            <View style={[styles.stepLine]} />
            <View style={[styles.stepDot, step >= 3 ? styles.stepDotActive : {}]} />
          </View>

          <View style={{ marginTop: 8, marginBottom: 6 }}>{renderStepContent()}</View>

          <TouchableOpacity style={styles.button} onPress={handleNext} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{step < 3 ? "Next" : "Reset Password"}</Text>}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondary}
            onPress={() => {
              if (step === 1) {
                // go back to login
                // @ts-ignore
                navigation.navigate("Login");
              } else {
                setStep((s) => s - 1);
              }
            }}
          >
            <Text style={styles.secondaryText}>{step === 1 ? "Back to Login" : "Previous"}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ForgetPassword;

/* ---------- styles ---------- */
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#0b1b3a",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    paddingHorizontal: 16,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "linear-gradient(180deg, #1e3a8a, #4338ca)", // RN ignores CSS gradients — kept for visual cue; backgroundColor below actual used
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#0f172a",
    color: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#16327a",
    marginBottom: 8,
  },
  button: {
    marginTop: 8,
    backgroundColor: "#0ea5e9",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#072044",
    fontWeight: "700",
    fontSize: 16,
  },
  secondary: {
    marginTop: 12,
    alignItems: "center",
  },
  secondaryText: {
    color: "#dbeafe",
  },
  errorText: {
    color: "#fca5a5",
    marginBottom: 6,
  },
  stepIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 12,
    backgroundColor: "#93c5fd",
  },
  stepDotActive: {
    backgroundColor: "#06b6d4",
  },
  stepLine: {
    width: 28,
    height: 2,
    backgroundColor: "#93c5fd",
    marginHorizontal: 6,
  },
});
