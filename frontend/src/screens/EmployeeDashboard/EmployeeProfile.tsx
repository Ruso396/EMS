import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  TextInput,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API, { UPLOADS_BASE_URL } from "../../utils/api";
import ChangePassword from "../../components/ChangePassword";
import * as ImagePicker from "expo-image-picker";
import { Svg, Path } from "react-native-svg";

// ================= SVG ICONS =================

const LockIcon = ({ color = "#3B5BDB" }: { color?: string }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24">
    <Path
      d="M6 10V8a6 6 0 0112 0v2M5 10h14v12H5z"
      stroke={color}
      strokeWidth={2}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const EditIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24">
    <Path
      d="M12 20h9M16.5 3.5l4 4L8 20H4v-4L16.5 3.5z"
      stroke="#fff"
      strokeWidth={2}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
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

// ================= HELPER FUNCTION =================

const renderAboutMeText = (employee: any) => {
  const parts: React.ReactElement[] = [];
  let index = 0;
  
  if (employee.emp_id) {
    parts.push(
      <Text key={index++}>
        My employee ID is <Text style={styles.boldText}>{employee.emp_id}</Text>
      </Text>
    );
  }
  
  if (employee.designation) {
    parts.push(
      <Text key={index++}>
        {" "}I am a <Text style={styles.boldText}>{employee.designation}</Text>
      </Text>
    );
  }
  
  if (employee.email) {
    parts.push(
      <Text key={index++}>
        {" "}reachable at <Text style={styles.boldText}>{employee.email}</Text>
      </Text>
    );
  }
  
  if (employee.mobile) {
    parts.push(
      <Text key={index++}>
        {" "}contactable via <Text style={styles.boldText}>{employee.mobile}</Text>
      </Text>
    );
  }
  
  const locationParts = [];
  if (employee.city) locationParts.push(employee.city);
  if (employee.state) locationParts.push(employee.state);
  if (employee.country) locationParts.push(employee.country);
  
  if (locationParts.length > 0) {
    parts.push(
      <Text key={index++}>
        {" "}based in <Text style={styles.boldText}>{locationParts.join(", ")}</Text>
      </Text>
    );
  }
  
  if (employee.address) {
    parts.push(
      <Text key={index++}>
        {" "}residing at <Text style={styles.boldText}>{employee.address}</Text>
      </Text>
    );
  }
  
  if (employee.dob) {
    parts.push(
      <Text key={index++}>
        {" "}born on <Text style={styles.boldText}>{employee.dob}</Text>
      </Text>
    );
  }
  
  if (employee.doj) {
    parts.push(
      <Text key={index++}>
        {" "}joined the organization on <Text style={styles.boldText}>{employee.doj}</Text>
      </Text>
    );
  }
  
  if (parts.length === 0) {
    return <Text>No information available.</Text>;
  }
  
  return <Text>{parts}.</Text>;
};

// ================= EDIT PROFILE MODAL COMPONENT =================

const EditProfileModal = ({ visible, employee, onClose, onSave }: any) => {
  const [form, setForm] = useState<any>({});
  const [photoPreview, setPhotoPreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && employee) {
      setForm({
        first_name: employee.first_name || "",
        last_name: employee.last_name || "",
        email: employee.email || "",
        mobile: employee.mobile || "",
        designation: employee.designation || "",
        city: employee.city || "",
        state: employee.state || "",
        country: employee.country || "",
        dob: employee.dob || "",
        doj: employee.doj || "",
        address: employee.address || "",
      });
      setPhotoPreview(
        employee.photo
          ? `${UPLOADS_BASE_URL}/${employee.photo}`
          : "https://i.pravatar.cc/150"
      );
    }
  }, [visible, employee]);

  const handleChange = (key: string, value: string) => {
    setForm((prev: any) => ({ ...prev, [key]: value }));
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setPhotoPreview(asset.uri);
      setForm((prev: any) => ({
        ...prev,
        photo: {
          uri: asset.uri,
          name: asset.fileName || "photo.jpg",
          type: "image/jpeg",
        },
      }));
    }
  };

  const handleSave = async () => {
    if (!employee?.id && !employee?.emp_id) {
      Alert.alert("Error", "Employee ID not found");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    const empId = employee.id || employee.emp_id;
    formData.append("id", String(empId));

    for (const key of Object.keys(form)) {
      if (key === "photo") {
        if (form.photo?.uri) {
          formData.append("upload", form.photo);
        }
      } else {
        formData.append(key, String(form[key] ?? ""));
      }
    }

    try {
      const res = await API.post("api/employee/update.php", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.status) {
        Alert.alert("Success", "Profile updated successfully!");
        onSave();
        onClose();
      } else {
        Alert.alert("Failed", res.data.message || "Update failed");
      }
    } catch (err) {
      Alert.alert("Error", "Something went wrong");
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBG}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.modalScroll} 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.modalScrollContent}
          >
            {/* Profile Image */}
            <View style={styles.modalImageContainer}>
              <Image
                source={{ uri: photoPreview || "https://i.pravatar.cc/150" }}
                style={styles.modalProfileImage}
              />
              <TouchableOpacity style={styles.modalCameraBtn} onPress={pickImage}>
                <CameraIcon />
              </TouchableOpacity>
            </View>

            {/* Form Fields */}
            <View style={styles.modalForm}>
              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>First Name</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.first_name}
                  onChangeText={(t) => handleChange("first_name", t)}
                  placeholder="Enter first name"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>Last Name</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.last_name}
                  onChangeText={(t) => handleChange("last_name", t)}
                  placeholder="Enter last name"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>Email</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.email}
                  onChangeText={(t) => handleChange("email", t)}
                  placeholder="Enter email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>Phone</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.mobile}
                  onChangeText={(t) => handleChange("mobile", t)}
                  placeholder="Enter phone number"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>Designation</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.designation}
                  onChangeText={(t) => handleChange("designation", t)}
                  placeholder="Enter designation"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>City</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.city}
                  onChangeText={(t) => handleChange("city", t)}
                  placeholder="Enter city"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>State</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.state}
                  onChangeText={(t) => handleChange("state", t)}
                  placeholder="Enter state"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>Country</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.country}
                  onChangeText={(t) => handleChange("country", t)}
                  placeholder="Enter country"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>Date of Birth</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.dob}
                  onChangeText={(t) => handleChange("dob", t)}
                  placeholder="YYYY-MM-DD"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>Date of Joining</Text>
                <TextInput
                  style={styles.modalInput}
                  value={form.doj}
                  onChangeText={(t) => handleChange("doj", t)}
                  placeholder="YYYY-MM-DD"
                />
              </View>

              <View style={styles.modalInputWrap}>
                <Text style={styles.modalLabel}>Address</Text>
                <TextInput
                  style={[styles.modalInput, styles.modalTextarea]}
                  value={form.address}
                  onChangeText={(t) => handleChange("address", t)}
                  placeholder="Enter address"
                  multiline
                  numberOfLines={4}
                />
              </View>
            </View>
          </ScrollView>

          {/* Buttons */}
          <View style={styles.modalBtnRow}>
            <TouchableOpacity
              style={[styles.modalCancelBtn, loading && styles.modalBtnDisabled]}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.modalBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalSaveBtn, loading && styles.modalBtnDisabled]}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.modalBtnText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// ================= MAIN COMPONENT =================

export default function EmployeeProfile({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [employee, setEmployee] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    loadEmployee();
  }, []);

  const loadEmployee = async () => {
    const raw = await AsyncStorage.getItem("user");
    const user = raw ? JSON.parse(raw) : null;

    if (!user?.emp_id) return;

    try {
      const { data } = await API.get(`api/employee/get_one.php?emp_id=${user.emp_id}`);
      setEmployee(data);
    } catch (err) {
      Alert.alert("Error", "Failed to load profile");
    }
  };

  const handleProfileUpdate = () => {
    loadEmployee(); // Reload profile data after update
  };

  if (!employee) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 15, color: "#64748b", fontWeight: "500" }}>
          Loading profile...
        </Text>
      </View>
    );
  }

  const location = employee.city || employee.state || employee.country || "";
  
  // Calculate bottom padding to account for footer (70px min height + safe area + extra spacing)
  const bottomPadding = Math.max(insets.bottom, Platform.OS === "ios" ? 8 : 12);
  const footerHeight = 70 + bottomPadding;
  const scrollBottomPadding = footerHeight + 20; // Footer height + extra spacing

  return (
    <ScrollView 
      style={styles.root}
      contentContainerStyle={{ paddingBottom: scrollBottomPadding }}
      showsVerticalScrollIndicator={true}
    >
      <View style={styles.card}>
        {/* ========= PROFILE HEADER SECTION ========= */}
        <View style={styles.headerSection}>
          {/* Profile Image */}
          <View style={styles.profileImageContainer}>
            <Image
              source={{
                uri: employee.photo
                  ? `${UPLOADS_BASE_URL}/${employee.photo}`
                  : "https://i.pravatar.cc/150",
              }}
              style={styles.profileImage}
            />
          </View>

          {/* Name, Location, and Employee ID */}
          <View style={styles.nameLocationContainer}>
            <Text style={styles.empName}>
              {employee.first_name} {employee.last_name}
            </Text>
            {location ? <Text style={styles.location}>{location}</Text> : null}
            {employee.emp_id ? (
              <Text style={styles.empId}>{employee.emp_id}</Text>
            ) : null}
          </View>

          {/* Curved Shape Overlay */}
          <View style={styles.curvedOverlay} />
        </View>

        {/* ========= ACTION BUTTONS ========= */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => setShowEditModal(true)}
          >
            <EditIcon />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* ========= ABOUT ME SECTION ========= */}
        <View style={styles.aboutMeSection}>
          <Text style={styles.aboutMeHeading}>About me:</Text>
          <Text style={styles.aboutMeText}>
            {renderAboutMeText(employee)}
          </Text>
        </View>

        {/* ========= CHANGE PASSWORD SECTION ========= */}
        <View style={styles.changePasswordSection}>
          <TouchableOpacity
            style={styles.changePasswordBtn}
            onPress={() => setShowPasswordModal(true)}
          >
            <LockIcon color="#ffffff" />
            <Text style={styles.changePasswordText}>Change Password</Text>
          </TouchableOpacity>
        </View>

        {/* ========= EDIT PROFILE MODAL ========= */}
        <EditProfileModal
          visible={showEditModal}
          employee={employee}
          onClose={() => setShowEditModal(false)}
          onSave={handleProfileUpdate}
        />

        {/* ========= CHANGE PASSWORD MODAL ========= */}
        <Modal visible={showPasswordModal} transparent animationType="slide">
          <View style={styles.modalBG}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Change Password</Text>
                <TouchableOpacity
                  onPress={() => setShowPasswordModal(false)}
                  style={styles.closeBtn}
                >
                  <Text style={styles.closeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
              <ChangePassword
                onClose={() => setShowPasswordModal(false)}
                onSuccess={() => {
                  // Optionally reload profile or show success message
                }}
              />
            </View>
          </View>
        </Modal>
      </View>
    </ScrollView>
  );
}

// ================= STYLES =================

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 0,
    margin: 0,
    marginBottom: 0,
    paddingBottom: 0,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },

  /* ==== Header Section ==== */
  headerSection: {
    backgroundColor: "#04052F",
    paddingTop: 50,
    paddingBottom: 90,
    paddingHorizontal: 20,
    position: "relative",
    minHeight: 250,
    flexDirection: "row",
    alignItems: "flex-end",
  },
  profileImageContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#e2e8f0",
    borderWidth: 4.5,
    borderColor: "#ffffff",
    overflow: "hidden",
    marginRight: 20,
    marginBottom: -45,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: 55,
  },
  nameLocationContainer: {
    flex: 1,
    paddingBottom: 24,
  },
  empName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#ffffff",
    marginBottom: 8,
    letterSpacing: 0.2,
    lineHeight: 34,
  },
  location: {
    fontSize: 15,
    color: "#ffffff",
    fontWeight: "400",
    opacity: 0.95,
    letterSpacing: 0.1,
    marginBottom: 6,
    lineHeight: 20,
  },
  empId: {
    fontSize: 13,
    color: "#ffffff",
    fontWeight: "500",
    opacity: 0.8,
    letterSpacing: 0.3,
    lineHeight: 18,
  },
  curvedOverlay: {
    position: "absolute",
    right: -80,
    top: -20,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#87CEEB",
    opacity: 0.4,
  },

  /* ==== Action Buttons ==== */
  actionButtonsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    justifyContent: "flex-end",
    gap: 12,
  },
  editBtn: {
    backgroundColor: "#04052F",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#3B5BDB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  editBtnText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 15,
    letterSpacing: 0.2,
  },

  /* ==== About Me Section ==== */
  aboutMeSection: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 28,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },

  /* ==== Change Password Section ==== */
  changePasswordSection: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 40,
  },
  changePasswordBtn: {
    backgroundColor: "#04052F",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#3B5BDB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  changePasswordText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 15,
    letterSpacing: 0.2,
  },
  aboutMeHeading: {
    fontSize: 19,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 16,
    letterSpacing: 0.1,
  },
  aboutMeText: {
    fontSize: 15.5,
    color: "#475569",
    lineHeight: 26,
    letterSpacing: 0.1,
    fontWeight: "400",
  },
  boldText: {
    fontWeight: "700",
    color: "#0f172a",
  },

  /* ==== Modal ==== */
  modalBG: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    maxHeight: "90%",
    minHeight: 400,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    overflow: "hidden",
  },
  modalBox: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 22,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.1,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  closeBtnText: {
    fontSize: 20,
    color: "#64748b",
    fontWeight: "600",
  },
  modalScroll: {
    maxHeight: 500,
  },
  modalScrollContent: {
    paddingBottom: 24,
  },
  modalImageContainer: {
    alignItems: "center",
    marginTop: 24,
    marginBottom: 28,
  },
  modalProfileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  modalCameraBtn: {
    position: "absolute",
    bottom: 0,
    right: "35%",
    backgroundColor: "#3B5BDB",
    padding: 12,
    borderRadius: 30,
    shadowColor: "#3B5BDB",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  modalForm: {
    padding: 20,
  },
  modalInputWrap: {
    marginBottom: 22,
  },
  modalLabel: {
    marginBottom: 10,
    fontWeight: "600",
    fontSize: 14,
    color: "#475569",
    letterSpacing: 0.1,
  },
  modalInput: {
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    padding: 15,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "400",
  },
  modalTextarea: {
    height: 100,
    textAlignVertical: "top",
  },
  modalBtnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 22,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    gap: 12,
  },
  modalSaveBtn: {
    flex: 1,
    backgroundColor: "#16a34a",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#16a34a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: "#64748b",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBtnText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
  modalBtnDisabled: {
    opacity: 0.6,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
});
