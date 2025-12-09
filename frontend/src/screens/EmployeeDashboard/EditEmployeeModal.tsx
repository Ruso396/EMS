import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import API, { UPLOADS_BASE_URL } from "../../utils/api";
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

const CameraIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 7h3l2-2h6l2 2h3v11a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
      stroke="#fff"
      strokeWidth={2}
    />
    <Path d="M12 15a2 2 0 100-4 2 2 0 000 4z" fill="#fff" />
  </Svg>
);

// ================= TYPES =================

type Employee = {
  id?: string;
  emp_id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  designation?: string;
  mobile?: string;
  address?: string;
  photo?: string;
  about_me?: string;
};

type EditEmployeeModalProps = {
  visible: boolean;
  employee: Employee;
  onClose: () => void;
  onSave: (updatedEmployee: Employee) => void;
};

// ================= VALIDATION HELPERS =================

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validateRequired = (value: string | undefined): boolean => {
  return value !== undefined && value.trim().length > 0;
};

// ================= MAIN COMPONENT =================

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({
  visible,
  employee,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<Employee>({
    first_name: "",
    last_name: "",
    email: "",
    mobile: "",
    designation: "",
    address: "",
    about_me: "",
  });
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [photoFile, setPhotoFile] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && employee) {
      setForm({
        first_name: employee.first_name || "",
        last_name: employee.last_name || "",
        email: employee.email || "",
        mobile: employee.mobile || "",
        designation: employee.designation || "",
        address: employee.address || "",
        about_me: employee.about_me || "",
      });
      setPhotoPreview(
        employee.photo
          ? `${UPLOADS_BASE_URL}/${employee.photo}`
          : "https://i.pravatar.cc/150"
      );
      setPhotoFile(null);
      setErrors({});
    }
  }, [visible, employee]);

  const handleChange = (key: keyof Employee, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear error when user starts typing
    if (errors[key]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        setPhotoPreview(asset.uri);
        setPhotoFile({
          uri: asset.uri,
          name: asset.fileName || "photo.jpg",
          type: "image/jpeg",
        });
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!validateRequired(form.first_name)) {
      newErrors.first_name = "First name is required";
    }

    if (!validateRequired(form.last_name)) {
      newErrors.last_name = "Last name is required";
    }

    if (!validateRequired(form.email)) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!validateRequired(form.mobile)) {
      newErrors.mobile = "Phone number is required";
    }

    if (!validateRequired(form.designation)) {
      newErrors.designation = "Role/Designation is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fix the errors before saving");
      return;
    }

    if (!employee?.id && !employee?.emp_id) {
      Alert.alert("Error", "Employee ID not found");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      const empId = employee.id || employee.emp_id;
      formData.append("id", String(empId));

      // Append form fields
      formData.append("first_name", form.first_name || "");
      formData.append("last_name", form.last_name || "");
      formData.append("email", form.email || "");
      formData.append("mobile", form.mobile || "");
      formData.append("designation", form.designation || "");
      formData.append("address", form.address || "");
      formData.append("about_me", form.about_me || "");

      // Append photo if changed
      if (photoFile) {
        formData.append("upload", photoFile as any);
      }

      const res = await API.post("api/employee/update.php", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.status) {
        Alert.alert("Success", "Profile updated successfully!");
        // Return updated employee data
        const updatedEmployee = {
          ...employee,
          ...form,
          photo: photoFile ? photoPreview : employee.photo,
        };
        onSave(updatedEmployee);
      } else {
        Alert.alert("Failed", res.data.message || "Update failed");
      }
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.message || "Something went wrong");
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
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerText}>Edit Profile</Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessible={true}
              accessibilityLabel="Close modal"
            >
              <CloseIcon />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Profile Image */}
            <View style={styles.imageSection}>
              <View style={styles.imageWrap}>
                <Image
                  source={{ uri: photoPreview || "https://i.pravatar.cc/150" }}
                  style={styles.profileImage}
                />
                <TouchableOpacity
                  style={styles.cameraBtn}
                  onPress={pickImage}
                  accessible={true}
                  accessibilityLabel="Change profile picture"
                >
                  <CameraIcon />
                </TouchableOpacity>
              </View>
            </View>

            {/* Form Fields */}
            <View style={styles.form}>
              {/* First Name */}
              <View style={styles.inputWrap}>
                <Text style={styles.label}>
                  First Name <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, errors.first_name && styles.inputError]}
                  value={form.first_name}
                  onChangeText={(t) => handleChange("first_name", t)}
                  placeholder="Enter first name"
                  placeholderTextColor="#94a3b8"
                  accessible={true}
                  accessibilityLabel="First name input"
                />
                {errors.first_name && (
                  <Text style={styles.errorText}>{errors.first_name}</Text>
                )}
              </View>

              {/* Last Name */}
              <View style={styles.inputWrap}>
                <Text style={styles.label}>
                  Last Name <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, errors.last_name && styles.inputError]}
                  value={form.last_name}
                  onChangeText={(t) => handleChange("last_name", t)}
                  placeholder="Enter last name"
                  placeholderTextColor="#94a3b8"
                  accessible={true}
                  accessibilityLabel="Last name input"
                />
                {errors.last_name && (
                  <Text style={styles.errorText}>{errors.last_name}</Text>
                )}
              </View>

              {/* Email */}
              <View style={styles.inputWrap}>
                <Text style={styles.label}>
                  Email <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, errors.email && styles.inputError]}
                  value={form.email}
                  onChangeText={(t) => handleChange("email", t)}
                  placeholder="Enter email address"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  accessible={true}
                  accessibilityLabel="Email input"
                />
                {errors.email && (
                  <Text style={styles.errorText}>{errors.email}</Text>
                )}
              </View>

              {/* Phone */}
              <View style={styles.inputWrap}>
                <Text style={styles.label}>
                  Phone <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[styles.input, errors.mobile && styles.inputError]}
                  value={form.mobile}
                  onChangeText={(t) => handleChange("mobile", t)}
                  placeholder="Enter phone number"
                  placeholderTextColor="#94a3b8"
                  keyboardType="phone-pad"
                  accessible={true}
                  accessibilityLabel="Phone input"
                />
                {errors.mobile && (
                  <Text style={styles.errorText}>{errors.mobile}</Text>
                )}
              </View>

              {/* Role/Designation */}
              <View style={styles.inputWrap}>
                <Text style={styles.label}>
                  Role/Designation <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.designation && styles.inputError,
                  ]}
                  value={form.designation}
                  onChangeText={(t) => handleChange("designation", t)}
                  placeholder="Enter your role or designation"
                  placeholderTextColor="#94a3b8"
                  accessible={true}
                  accessibilityLabel="Role input"
                />
                {errors.designation && (
                  <Text style={styles.errorText}>{errors.designation}</Text>
                )}
              </View>

              {/* About Me */}
              <View style={styles.inputWrap}>
                <Text style={styles.label}>About Me</Text>
                <TextInput
                  style={[styles.input, styles.textarea]}
                  value={form.about_me}
                  onChangeText={(t) => handleChange("about_me", t)}
                  placeholder="Tell us about yourself..."
                  placeholderTextColor="#94a3b8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  accessible={true}
                  accessibilityLabel="About me input"
                />
              </View>
            </View>
          </ScrollView>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.cancelBtn, loading && styles.btnDisabled]}
              onPress={onClose}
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
              accessibilityLabel="Save changes"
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
    maxWidth: 500,
    maxHeight: "90%",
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
  headerText: {
    fontSize: 22,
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  imageSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  imageWrap: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "#e2e8f0",
    overflow: "hidden",
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  profileImage: {
    width: "100%",
    height: "100%",
  },
  cameraBtn: {
    position: "absolute",
    bottom: -4,
    right: -4,
    backgroundColor: "#3B5BDB",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    minHeight: 44,
    minWidth: 44,
  },
  form: {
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
  inputError: {
    borderColor: "#dc2626",
  },
  textarea: {
    height: 100,
    textAlignVertical: "top",
    minHeight: 100,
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

export default EditEmployeeModal;

