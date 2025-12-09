import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import API from "../../utils/api";
import { Svg, Path } from "react-native-svg";

// ================= SVG ICONS =================

const CloseIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path
      d="M18 6L6 18M6 6l12 12"
      stroke="#64748b"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const LockIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24">
    <Path
      d="M6 10V8a6 6 0 0112 0v2M5 10h14v12H5z"
      stroke="#3B5BDB"
      strokeWidth={2}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// ================= TYPES =================

type ChangePasswordModalProps = {
  visible: boolean;
  onClose: () => void;
};

// ================= VALIDATION HELPERS =================

const MIN_PASSWORD_LENGTH = 6;

const validatePassword = (password: string): boolean => {
  return password.length >= MIN_PASSWORD_LENGTH;
};

// ================= MAIN COMPONENT =================

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  visible,
  onClose,
}) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrors({});
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!currentPassword.trim()) {
      newErrors.currentPassword = "Current password is required";
    }

    if (!newPassword.trim()) {
      newErrors.newPassword = "New password is required";
    } else if (!validatePassword(newPassword)) {
      newErrors.newPassword = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your new password";
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (currentPassword === newPassword && newPassword.trim()) {
      newErrors.newPassword = "New password must be different from current password";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fix the errors before saving");
      return;
    }

    setLoading(true);

    try {
      // Replace with your actual API endpoint
      const response = await API.post("api/employee/change_password.php", {
        current_password: currentPassword,
        new_password: newPassword,
      });

      if (response.data.status) {
        Alert.alert("Success", "Password changed successfully!", [
          {
            text: "OK",
            onPress: handleClose,
          },
        ]);
      } else {
        Alert.alert("Failed", response.data.message || "Failed to change password");
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again.";
      Alert.alert("Error", errorMessage);
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <LockIcon />
              <Text style={styles.headerText}>Change Password</Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeBtn}
              accessible={true}
              accessibilityLabel="Close modal"
            >
              <CloseIcon />
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Current Password */}
            <View style={styles.inputWrap}>
              <Text style={styles.label}>
                Current Password <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.input,
                    styles.passwordInput,
                    errors.currentPassword && styles.inputError,
                  ]}
                  value={currentPassword}
                  onChangeText={(t) => {
                    setCurrentPassword(t);
                    if (errors.currentPassword) {
                      setErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.currentPassword;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Enter current password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showCurrentPassword}
                  accessible={true}
                  accessibilityLabel="Current password input"
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  accessible={true}
                  accessibilityLabel={
                    showCurrentPassword ? "Hide password" : "Show password"
                  }
                >
                  <Text style={styles.eyeText}>
                    {showCurrentPassword ? "👁️" : "👁️‍🗨️"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.currentPassword && (
                <Text style={styles.errorText}>{errors.currentPassword}</Text>
              )}
            </View>

            {/* New Password */}
            <View style={styles.inputWrap}>
              <Text style={styles.label}>
                New Password <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.input,
                    styles.passwordInput,
                    errors.newPassword && styles.inputError,
                  ]}
                  value={newPassword}
                  onChangeText={(t) => {
                    setNewPassword(t);
                    if (errors.newPassword) {
                      setErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.newPassword;
                        return newErrors;
                      });
                    }
                    // Clear confirm password error if passwords now match
                    if (t === confirmPassword && errors.confirmPassword) {
                      setErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.confirmPassword;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder={`Enter new password (min ${MIN_PASSWORD_LENGTH} characters)`}
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showNewPassword}
                  accessible={true}
                  accessibilityLabel="New password input"
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  accessible={true}
                  accessibilityLabel={
                    showNewPassword ? "Hide password" : "Show password"
                  }
                >
                  <Text style={styles.eyeText}>
                    {showNewPassword ? "👁️" : "👁️‍🗨️"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.newPassword && (
                <Text style={styles.errorText}>{errors.newPassword}</Text>
              )}
            </View>

            {/* Confirm Password */}
            <View style={styles.inputWrap}>
              <Text style={styles.label}>
                Confirm New Password <Text style={styles.required}>*</Text>
              </Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[
                    styles.input,
                    styles.passwordInput,
                    errors.confirmPassword && styles.inputError,
                  ]}
                  value={confirmPassword}
                  onChangeText={(t) => {
                    setConfirmPassword(t);
                    if (errors.confirmPassword) {
                      setErrors((prev) => {
                        const newErrors = { ...prev };
                        delete newErrors.confirmPassword;
                        return newErrors;
                      });
                    }
                  }}
                  placeholder="Confirm new password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={!showConfirmPassword}
                  accessible={true}
                  accessibilityLabel="Confirm password input"
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  accessible={true}
                  accessibilityLabel={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  <Text style={styles.eyeText}>
                    {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.confirmPassword && (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              )}
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.cancelBtn, loading && styles.btnDisabled]}
              onPress={handleClose}
              disabled={loading}
              accessible={true}
              accessibilityLabel="Cancel"
              accessibilityRole="button"
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveBtn, loading && styles.btnDisabled]}
              onPress={handleSave}
              disabled={loading}
              accessible={true}
              accessibilityLabel="Save password"
              accessibilityRole="button"
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.saveBtnText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// ================= STYLES =================

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    width: "100%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.3,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 44,
    minWidth: 44,
  },
  form: {
    padding: 20,
    gap: 16,
  },
  inputWrap: {
    marginBottom: 4,
  },
  label: {
    marginBottom: 8,
    fontWeight: "600",
    fontSize: 14,
    color: "#475569",
    letterSpacing: 0.2,
  },
  required: {
    color: "#dc2626",
  },
  passwordContainer: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "500",
    minHeight: 44,
  },
  passwordInput: {
    flex: 1,
    paddingRight: 50,
  },
  inputError: {
    borderColor: "#dc2626",
  },
  eyeBtn: {
    position: "absolute",
    right: 14,
    padding: 4,
    minHeight: 44,
    minWidth: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  eyeText: {
    fontSize: 20,
  },
  errorText: {
    color: "#dc2626",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  btnRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    gap: 12,
  },
  saveBtn: {
    backgroundColor: "#16a34a",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 28,
    shadowColor: "#16a34a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 44,
    minWidth: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 28,
    minHeight: 44,
    minWidth: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  saveBtnText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  cancelBtnText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  btnDisabled: {
    opacity: 0.6,
  },
});

export default ChangePasswordModal;

