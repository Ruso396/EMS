import React, { useState, useEffect } from "react";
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
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../utils/api";

type ChangePasswordProps = {
  onClose: () => void;
  onSuccess?: () => void;
};

const ChangePassword: React.FC<ChangePasswordProps> = ({ onClose, onSuccess }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    loadUserEmail();
  }, []);

  const loadUserEmail = async () => {
    try {
      const raw = await AsyncStorage.getItem("user");
      const user = raw ? JSON.parse(raw) : null;
      if (user?.email) {
        setUserEmail(user.email);
      }
    } catch (err) {
      console.error("Error loading user email:", err);
    }
  };

  const validateForm = (): boolean => {
    const tempErrors: typeof errors = {};

    if (!currentPassword.trim()) {
      tempErrors.currentPassword = "Current password is required";
    }

    if (!newPassword.trim()) {
      tempErrors.newPassword = "New password is required";
    } else if (newPassword.length < 6) {
      tempErrors.newPassword = "Password must be at least 6 characters";
    }

    if (!confirmPassword.trim()) {
      tempErrors.confirmPassword = "Please confirm your new password";
    } else if (newPassword !== confirmPassword) {
      tempErrors.confirmPassword = "Passwords do not match";
    }

    if (currentPassword && newPassword && currentPassword === newPassword) {
      tempErrors.newPassword = "New password must be different from current password";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validateForm()) {
      return;
    }

    if (!userEmail) {
      Alert.alert("Error", "User email not found. Please log in again.");
      return;
    }

    setLoading(true);

    try {
      // Step 1: Verify current password using login endpoint
      const verifyResponse = await API.post("/api/auth/login.php", {
        email: userEmail,
        password: currentPassword,
      });

      if (!verifyResponse.data?.status) {
        setErrors({ currentPassword: "Current password is incorrect" });
        Alert.alert("Error", verifyResponse.data?.message || "Current password is incorrect");
        setLoading(false);
        return;
      }

      // Step 2: If current password is correct, proceed with password reset
      const response = await API.post("/api/forgetpassword/reset_password.php", {
        email: userEmail,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      if (response.data?.status) {
        Alert.alert("Success", "Password changed successfully!", [
          {
            text: "OK",
            onPress: () => {
              setCurrentPassword("");
              setNewPassword("");
              setConfirmPassword("");
              setErrors({});
              if (onSuccess) onSuccess();
              onClose();
            },
          },
        ]);
      } else {
        Alert.alert("Error", response.data?.message || "Failed to change password");
      }
    } catch (err: any) {
      console.error("Change password error:", err);
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again.";
      
      // Handle specific error for incorrect current password
      if (err.response?.data?.message?.toLowerCase().includes("incorrect password")) {
        setErrors({ currentPassword: "Current password is incorrect" });
        Alert.alert("Error", "Current password is incorrect");
      } else {
        Alert.alert("Error", errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <View style={styles.formContainer}>
        {/* Current Password */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Current Password</Text>
          <TextInput
            value={currentPassword}
            onChangeText={(text) => {
              setCurrentPassword(text);
              setErrors((prev) => ({ ...prev, currentPassword: undefined }));
            }}
            placeholder="Enter current password"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            style={[styles.input, errors.currentPassword && styles.inputError]}
            editable={!loading}
          />
          {errors.currentPassword ? (
            <Text style={styles.errorText}>{errors.currentPassword}</Text>
          ) : null}
        </View>

        {/* New Password */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>New Password</Text>
          <TextInput
            value={newPassword}
            onChangeText={(text) => {
              setNewPassword(text);
              setErrors((prev) => ({ ...prev, newPassword: undefined }));
            }}
            placeholder="Enter new password (min 6 characters)"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            style={[styles.input, errors.newPassword && styles.inputError]}
            editable={!loading}
          />
          {errors.newPassword ? (
            <Text style={styles.errorText}>{errors.newPassword}</Text>
          ) : null}
        </View>

        {/* Confirm Password */}
        <View style={styles.inputWrapper}>
          <Text style={styles.label}>Confirm New Password</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text);
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }}
            placeholder="Confirm new password"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            style={[styles.input, errors.confirmPassword && styles.inputError]}
            editable={!loading}
          />
          {errors.confirmPassword ? (
            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
          ) : null}
        </View>

        {/* Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.cancelButton, loading && styles.buttonDisabled]}
            onPress={onClose}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.saveButton, loading && styles.buttonDisabled]}
            onPress={handleChangePassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.saveButtonText}>Update Password</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChangePassword;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
  },
  formContainer: {
    padding: 20,
    paddingBottom: 16,
  },
  inputWrapper: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 6,
    letterSpacing: 0.1,
  },
  input: {
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "400",
    height: 48,
  },
  inputError: {
    borderColor: "#ef4444",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 11,
    marginTop: 4,
    fontWeight: "500",
    minHeight: 16,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#64748b",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    height: 48,
  },
  cancelButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  saveButton: {
    flex: 1,
    backgroundColor: "#16a34a",
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    shadowColor: "#16a34a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

