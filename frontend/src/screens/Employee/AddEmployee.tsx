// NEW MODERN UI – AddEmployeeForm.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import { Svg, Path, Circle } from "react-native-svg";
import API from "../../utils/api";

type EmployeeForm = {
  emp_id: string;
  first_name: string;
  last_name: string;
  designation: string;
  email: string;
  mobile: string;
  country: string;
  state: string;
  city: string;
  dob: string;
  doj: string;
  address: string;
  password: string;
  confirmPassword: string;
};

type PickedImage = {
  uri: string;
  name: string;
  type: string;
} | null;

// SVG Icons
const UserIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 20v-1c0-2.761 3.582-5 8-5s8 2.239 8 5v1H4z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const EmailIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const PhoneIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7a2 2 0 011.72 2z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CalendarIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zM5 10h14M5 6h14v2H5V6z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LocationIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="10" r="3" stroke={color} strokeWidth="1.5" />
  </Svg>
);

const LockIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2zM7 11V7a5 5 0 0110 0v4"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const BriefcaseIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const IdCardIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CameraIcon = ({ size = 24, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="13" r="4" stroke={color} strokeWidth="1.5" />
  </Svg>
);

const AddEmployeeForm: React.FC = () => {
  const [form, setForm] = useState<EmployeeForm>({
    emp_id: "",
    first_name: "",
    last_name: "",
    designation: "",
    email: "",
    mobile: "",
    country: "",
    state: "",
    city: "",
    dob: "",
    doj: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [pickedImage, setPickedImage] = useState<PickedImage>(null);
  const [submitting, setSubmitting] = useState(false);

  const navigation = useNavigation<any>();

  // Fetch next emp_id
  useEffect(() => {
    const fetchNextEmpId = async () => {
      try {
        const res = await API.get("api/employee/get_next_empid.php");
        const empIdValue = res.data.next_emp_id;
        setForm((prev) => ({ ...prev, emp_id: empIdValue || "" }));
      } catch (err) {
        Alert.alert("Error", "Unable to fetch next employee ID.");
      }
    };
    fetchNextEmpId();
  }, []);

  const handleChange = (key: keyof EmployeeForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== "granted") {
      Alert.alert("Permission", "Gallery access is required.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    const uri = asset.uri;
    const name = asset.fileName || uri.split("/").pop() || `photo_${Date.now()}.jpg`;
    const ext = name.split(".").pop()?.toLowerCase();
    const type = ext === "png" ? "image/png" : "image/jpeg";

    setPickedImage({ uri, name, type });
  };

  const validate = () => {
    if (!form.emp_id.trim()) return "Employee ID is required.";
    if (!form.first_name.trim()) return "First name is required.";
    if (!form.last_name.trim()) return "Last name is required.";
    if (!form.designation.trim()) return "Designation is required.";
    if (!form.email.trim()) return "Email is required.";
    if (!/^[0-9]{10}$/.test(form.mobile)) return "Mobile must be 10 digits.";
    if (!form.country.trim()) return "Country is required.";
    if (!form.state.trim()) return "State is required.";
    if (!form.city.trim()) return "City is required.";
    if (!form.dob.trim()) return "Date of Birth is required.";
    if (!form.doj.trim()) return "Date of Joining is required.";
    if (!form.address.trim()) return "Address is required.";
    if (!pickedImage) return "Photo is required.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    if (form.password !== form.confirmPassword)
      return "Password and Confirm Password do not match.";
    return "";
  };

  const handleSubmit = async () => {
    const errorMsg = validate();
    if (errorMsg) {
      Alert.alert("Validation", errorMsg);
      return;
    }

    try {
      setSubmitting(true);
      const fd = new FormData();

      Object.keys(form).forEach((key) => {
        fd.append(key, (form as any)[key]);
      });

      if (pickedImage) {
        fd.append("photo", {
          uri: pickedImage.uri,
          name: pickedImage.name,
          type: pickedImage.type,
        } as any);
      }

      const response = await API.post("api/employee/add.php", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const result = response.data;
      if (result.status) {
        Alert.alert("Success", result.message || "Employee added successfully!", [
          {
            text: "OK",
            onPress: () => navigation.navigate("ManageEmployee"),
          },
        ]);
      } else {
        Alert.alert("Failed", result.message || "Failed to add employee.");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderInputField = (
    key: keyof EmployeeForm,
    label: string,
    icon: React.ReactNode,
    placeholder?: string,
    multiline?: boolean
  ) => {
    return (
      <View style={styles.fieldContainer} key={key}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.inputWrapper}>
          <View style={styles.iconContainer}>{icon}</View>
          <TextInput
            style={[styles.input, multiline && styles.multilineInput]}
            value={form[key]}
            onChangeText={(t) => handleChange(key, t)}
            placeholder={placeholder || `Enter ${label.toLowerCase()}`}
            placeholderTextColor="#9ca3af"
            multiline={multiline}
            numberOfLines={multiline ? 4 : 1}
            textAlignVertical={multiline ? "top" : "center"}
          />
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Add New Employee</Text>
          <Text style={styles.subtitle}>Fill in the details to add an employee</Text>
        </View>

        {/* Photo Upload Section */}
        <View style={styles.photoSection}>
          <TouchableOpacity
            onPress={pickImage}
            style={styles.photoContainer}
            activeOpacity={0.8}
          >
            {pickedImage ? (
              <View style={styles.photoPreview}>
                <Image source={{ uri: pickedImage.uri }} style={styles.photoImage} />
                <View style={styles.photoOverlay}>
                  <CameraIcon size={28} color="#ffffff" />
                  <Text style={styles.changePhotoText}>Change Photo</Text>
                </View>
              </View>
            ) : (
              <View style={styles.photoPlaceholder}>
                <CameraIcon size={40} color="#64748b" />
                <Text style={styles.addPhotoText}>Add Photo</Text>
                <Text style={styles.addPhotoSubtext}>Tap to upload</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Personal Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          {renderInputField("emp_id", "Employee ID", <IdCardIcon />, "Auto-generated")}
          
          <View style={styles.row}>
            <View style={[styles.fieldContainer, styles.halfField]}>
              <Text style={styles.label}>First Name</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <UserIcon />
                </View>
                <TextInput
                  style={styles.input}
                  value={form.first_name}
                  onChangeText={(t) => handleChange("first_name", t)}
                  placeholder="Enter first name"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            <View style={[styles.fieldContainer, styles.halfField]}>
              <Text style={styles.label}>Last Name</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <UserIcon />
                </View>
                <TextInput
                  style={styles.input}
                  value={form.last_name}
                  onChangeText={(t) => handleChange("last_name", t)}
                  placeholder="Enter last name"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>
          </View>

          {renderInputField("designation", "Designation", <BriefcaseIcon />, "e.g., Software Engineer")}
          {renderInputField("email", "Email Address", <EmailIcon />, "employee@example.com")}
          {renderInputField("mobile", "Mobile Number", <PhoneIcon />, "10 digits")}
        </View>

        {/* Location Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          
          {renderInputField("country", "Country", <LocationIcon />, "Enter country")}
          
          <View style={styles.row}>
            <View style={[styles.fieldContainer, styles.halfField]}>
              <Text style={styles.label}>State</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <LocationIcon />
                </View>
                <TextInput
                  style={styles.input}
                  value={form.state}
                  onChangeText={(t) => handleChange("state", t)}
                  placeholder="Enter state"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            <View style={[styles.fieldContainer, styles.halfField]}>
              <Text style={styles.label}>City</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <LocationIcon />
                </View>
                <TextInput
                  style={styles.input}
                  value={form.city}
                  onChangeText={(t) => handleChange("city", t)}
                  placeholder="Enter city"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>
          </View>

          {renderInputField("address", "Address", <LocationIcon />, "Enter full address", true)}
        </View>

        {/* Date Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Important Dates</Text>
          
          {renderInputField("dob", "Date of Birth", <CalendarIcon />, "YYYY-MM-DD")}
          {renderInputField("doj", "Date of Joining", <CalendarIcon />, "YYYY-MM-DD")}
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          {renderInputField("password", "Password", <LockIcon />, "Minimum 6 characters")}
          {renderInputField("confirmPassword", "Confirm Password", <LockIcon />, "Re-enter password")}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
          disabled={submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <View style={styles.submitButtonContent}>
              <ActivityIndicator size="small" color="#ffffff" />
              <Text style={styles.submitText}>Submitting...</Text>
            </View>
          ) : (
            <Text style={styles.submitText}>Add Employee</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default AddEmployeeForm;

const styles = StyleSheet.create({
  screen: {
    paddingTop: 8,
    paddingBottom: 120,
    paddingHorizontal: 20,
    backgroundColor: "#f3f4f6",
  },
  
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 20,
  },
  header: {
    marginBottom: 24,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  photoSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  photoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: "hidden",
    backgroundColor: "#f1f5f9",
    borderWidth: 3,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  photoPreview: {
    width: "100%",
    height: "100%",
    position: "relative",
  },
  photoImage: {
    width: "100%",
    height: "100%",
  },
  photoOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  changePhotoText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
  },
  photoPlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },
  addPhotoText: {
    color: "#475569",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 8,
  },
  addPhotoSubtext: {
    color: "#94a3b8",
    fontSize: 11,
    marginTop: 4,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: "#e2e8f0",
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  iconContainer: {
    paddingLeft: 16,
    paddingRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingRight: 16,
    fontSize: 15,
    color: "#1e293b",
    fontWeight: "500",
  },
  multilineInput: {
    paddingTop: 14,
    paddingBottom: 14,
    minHeight: 100,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  submitButton: {
    marginTop: 8,
    backgroundColor: "#0f172a",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0f172a",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  submitText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
