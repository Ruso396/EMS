// src/screens/AdminProfile.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
  Platform,
  TextInput,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { Svg, Path, Circle } from "react-native-svg";
import API, { UPLOADS_BASE_URL } from "../../utils/api";
import ChangePassword from "../../components/ChangePassword";

type Admin = {
  id?: string | number;
  name?: string;
  email?: string;
  phone?: string;
  image?: string | null;
  role?: string;
  location?: string;
  office_opening_date?: string;
  [k: string]: any;
};

const AdminProfile: React.FC = () => {
  const navigation = useNavigation<any>();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);

  // inline edit state
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
    location: "",
    office_opening_date: "",
    role: "",
    existing_image: "",
  });

  const [pickedImage, setPickedImage] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loadingPermissions, setLoadingPermissions] = useState(false);

  // Helper function to construct image URI
  const getImageUri = (imagePath: string | null | undefined): string | undefined => {
    if (!imagePath || imagePath === "") return undefined;
    
    // If it's already a full URL (http/https), return as is
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
      return imagePath;
    }
    
    // If it's a local file URI (file://), return as is
    if (imagePath.startsWith("file://")) {
      return imagePath;
    }
    
    // Otherwise, construct the full URL using UPLOADS_BASE_URL
    const cleanPath = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;
    return `${UPLOADS_BASE_URL}${cleanPath}`;
  };

  const fetchAdmin = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("api/admin/get_all.php");
      const data = res.data;

      if (data?.status && Array.isArray(data.admins) && data.admins.length > 0) {
        setAdmin(data.admins[0]);
      } else if (data && !data.status && data.message) {
        setError(String(data.message));
      } else if (Array.isArray(res.data) && res.data.length > 0) {
        setAdmin(res.data[0]);
      } else {
        setError("No admin data found");
      }
    } catch (err) {
      console.error("fetchAdmin error:", err);
      setError("Error fetching admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmin();
  }, []);

  // when admin loaded, sync into form
  useEffect(() => {
    if (admin) {
      setForm({
        id: String(admin.id ?? ""),
        name: admin.name ?? "",
        email: admin.email ?? "",
        phone: admin.phone ?? "",
        location: admin.location ?? "",
        office_opening_date: admin.office_opening_date ?? "",
        role: admin.role ?? "",
        existing_image: admin.image ?? "",
      });
    }
  }, [admin]);

  // request gallery permission once
  useEffect(() => {
    (async () => {
      if (Platform.OS !== "web") {
        setLoadingPermissions(true);
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        setLoadingPermissions(false);
        if (status !== "granted") {
          Alert.alert(
            "Permission required",
            "Please allow gallery access to upload a profile image."
          );
        }
      }
    })();
  }, []);

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      const asset = result.assets && result.assets[0];
      if (!asset || !asset.uri) {
        Alert.alert("Error", "Could not select image");
        return;
      }
      const uri = asset.uri;
      const name =
        asset.fileName ?? uri.split("/").pop() ?? `photo_${Date.now()}.jpg`;
      const ext = name.split(".").pop()?.toLowerCase() ?? "jpg";
      const type = ext === "png" ? "image/png" : "image/jpeg";

      setPickedImage({ uri, name, type });
    } catch (err) {
      console.error("pickImage error", err);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const pickFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission required",
        "Camera permission is required to take photo."
      );
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.8,
    });
    if (res.canceled) return;
    const asset = res.assets && res.assets[0];
    if (!asset?.uri) return;
    const uri = asset.uri;
    const name =
      asset.fileName ?? uri.split("/").pop() ?? `photo_${Date.now()}.jpg`;
    const ext = name.split(".").pop()?.toLowerCase() ?? "jpg";
    const type = ext === "png" ? "image/png" : "image/jpeg";
    setPickedImage({ uri, name, type });
  };

  const handleSubmit = async () => {
    setUploading(true);
    try {
      const data = new FormData();

      data.append("id", form.id ?? "");
      data.append("name", form.name ?? "");
      data.append("email", form.email ?? "");
      data.append("phone", form.phone ?? "");
      data.append("location", form.location ?? "");
      data.append("office_opening_date", form.office_opening_date ?? "");
      data.append("role", form.role ?? "");

      if (pickedImage) {
        data.append(
          "image",
          {
            uri: pickedImage.uri,
            name: pickedImage.name,
            type: pickedImage.type,
          } as any
        );
      } else {
        data.append("existing_image", form.existing_image ?? "");
      }

      const res = await API.post("api/admin/update.php", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const resData = res.data;
      console.log("Update response:", resData);
      
      if (resData && resData.status) {
        Alert.alert("Success", "Profile updated successfully");
        
        // Get the image path from backend response (could be filename or full path)
        const backendImage = resData.image || resData.admin?.image || resData.data?.image || form.existing_image;
        console.log("Backend image path:", backendImage);
        console.log("Full image URL will be:", backendImage ? getImageUri(backendImage) : "none");
        
        // Update local admin + form with backend image path
        const updatedAdmin: Admin = {
          ...admin,
          id: form.id,
          name: form.name,
          email: form.email,
          phone: form.phone,
          location: form.location,
          office_opening_date: form.office_opening_date,
          role: form.role,
          image: backendImage || "",
        };
        setAdmin(updatedAdmin);
        setForm((p) => ({
          ...p,
          existing_image: backendImage || "",
        }));
        setPickedImage(null);
        setIsEditing(false);
        
        // Refetch admin data to ensure we have the latest image path
        setTimeout(() => {
          fetchAdmin();
        }, 500);
      } else {
        Alert.alert(
          "Update failed",
          String(resData?.message ?? "Please try again")
        );
      }
    } catch (err) {
      console.error("update error", err);
      Alert.alert("Error", "Something went wrong while updating profile");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 12 }}>Loading admin...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: "#ef4444", marginBottom: 12 }}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchAdmin}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!admin) {
    return (
      <View style={styles.centered}>
        <Text>No admin data available</Text>
      </View>
    );
  }

  const imageSource =
    pickedImage?.uri
      ? { uri: pickedImage.uri }
      : (() => {
          const imageUri = getImageUri(form.existing_image) || getImageUri(admin.image);
          if (imageUri) {
            return { uri: imageUri };
          }
          return require("../../../assets/avatar.png");
        })();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Modern Profile Header Container */}
        <View style={styles.profileHeaderContainer}>
          <View style={styles.profileHeaderBackground} />
          
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarContainer}>
              <Image 
                source={imageSource} 
                style={styles.avatar} 
                resizeMode="cover"
                defaultSource={require("../../../assets/avatar.png")}
                onError={(error) => {
                  console.log("Image load error:", error.nativeEvent.error);
                  console.log("Image source:", imageSource);
                  console.log("Admin image:", admin.image);
                  console.log("Form existing_image:", form.existing_image);
                  console.log("UPLOADS_BASE_URL:", UPLOADS_BASE_URL);
                }}
                onLoad={() => {
                  console.log("Image loaded successfully");
                }}
              />
              {isEditing && (
                <View style={styles.avatarEditOverlay}>
                  <TouchableOpacity
                    style={styles.avatarEditBtn}
                    onPress={pickFromGallery}
                    disabled={loadingPermissions}
                  >
                    <GalleryIcon />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.avatarEditBtn}
                    onPress={pickFromCamera}
                  >
                    <CameraIcon />
                  </TouchableOpacity>
                </View>
              )}
            </View>
            
            {/* Name & Role Section */}
            <View style={styles.profileInfoSection}>
              <Text style={styles.profileName}>{admin.name || "Admin User"}</Text>
              <Text style={styles.profileSubtitle}>{admin.email || "admin@example.com"}</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>{admin.role || "Administrator"}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <View style={styles.cardContent}>
            {isEditing ? (
              <>
                <EditableRow
                  label="Name"
                  value={form.name}
                  icon={<UserIcon />}
                  onChangeText={(t: string) => handleChange("name", t)}
                />
                <EditableRow
                  label="Email"
                  value={form.email}
                  icon={<EmailIcon />}
                  keyboardType="email-address"
                  onChangeText={(t: string) => handleChange("email", t)}
                />
                <EditableRow
                  label="Role"
                  value={form.role}
                  icon={<ShieldIcon />}
                  onChangeText={(t: string) => handleChange("role", t)}
                />
                <EditableRow
                  label="Phone"
                  value={form.phone}
                  icon={<PhoneIcon />}
                  keyboardType="phone-pad"
                  onChangeText={(t: string) => handleChange("phone", t)}
                />
                <EditableRow
                  label="Location"
                  value={form.location}
                  icon={<LocationIcon />}
                  onChangeText={(t: string) => handleChange("location", t)}
                />
                <EditableRow
                  label="Office Open Date"
                  value={form.office_opening_date}
                  icon={<BuildingIcon />}
                  onChangeText={(t: string) => handleChange("office_opening_date", t)}
                />
              </>
            ) : (
              <>
                <Row label="Name" value={admin.name} icon={<UserIcon />} />
                <Row label="Email" value={admin.email} icon={<EmailIcon />} />
                <Row label="Role" value={admin.role} icon={<ShieldIcon />} />
                <Row label="Phone" value={admin.phone} icon={<PhoneIcon />} />
                <Row label="Location" value={admin.location} icon={<LocationIcon />} />
                <Row
                  label="Office Open Date"
                  value={admin.office_opening_date}
                  icon={<BuildingIcon />}
                />
              </>
            )}
          </View>

          <View style={styles.actions}>
            {isEditing ? (
              <>
                <TouchableOpacity
                  style={styles.editBtnWrapper}
                  onPress={handleSubmit}
                  disabled={uploading}
                >
                  <View style={styles.editBtn}>
                    {uploading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.editBtnText}>Update profile</Text>
                    )}
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setIsEditing(false);
                    setPickedImage(null);
                    if (admin) {
                      setForm({
                        id: String(admin.id ?? ""),
                        name: admin.name ?? "",
                        email: admin.email ?? "",
                        phone: admin.phone ?? "",
                        location: admin.location ?? "",
                        office_opening_date:
                          admin.office_opening_date ?? "",
                        role: admin.role ?? "",
                        existing_image: admin.image ?? "",
                      });
                    }
                  }}
                  style={styles.cancelEdit}
                >
                  <Text style={styles.cancelEditText}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.editBtnWrapper}
                  onPress={() => setIsEditing(true)}
                >
                  <View style={styles.editBtn}>
                    <Text style={styles.editBtnText}>Edit profile</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setShowPasswordModal(true)}
                  style={styles.changePwd}
                >
                  <Text style={styles.changePwdText}>Change Password?</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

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
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminProfile;

// SVG Icons for avatar actions
const GalleryIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CameraIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"
      stroke="#fff"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx={12} cy={13} r={4} stroke="#fff" strokeWidth={2} />
  </Svg>
);

// SVG Icons for profile fields
const UserIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 20v-1c0-2.761 3.582-5 8-5s8 2.239 8 5v1H4z"
      fill="#475569"
    />
  </Svg>
);

const EmailIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      stroke="#475569"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ShieldIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
      stroke="#475569"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

const PhoneIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"
      stroke="#475569"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const LocationIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"
      stroke="#475569"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Circle cx={12} cy={10} r={3} stroke="#475569" strokeWidth={1.8} fill="none" />
  </Svg>
);

const BuildingIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4"
      stroke="#475569"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M9 9v0M9 13v0M9 17v0M13 9v0M13 13v0M13 17v0"
      stroke="#475569"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const Row = ({ label, value, icon }: any) => (
  <View>
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <View style={styles.iconContainer}>{icon}</View>
      </View>
      <View style={styles.rowMiddle}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value ?? "N/A"}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.chev}>›</Text>
      </View>
    </View>
    <View style={styles.rowDivider} />
  </View>
);

const EditableRow = ({
  label,
  value,
  icon,
  onChangeText,
  keyboardType = "default",
}: any) => (
  <View>
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <View style={styles.iconContainer}>{icon}</View>
      </View>
      <View style={styles.rowMiddle}>
        <Text style={styles.rowLabel}>{label}</Text>
        <TextInput
          style={styles.editableValue}
          value={value ?? ""}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          placeholder="Enter value"
          placeholderTextColor="#9ca3af"
        />
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.chev}>›</Text>
      </View>
    </View>
    <View style={styles.rowDivider} />
  </View>
);


/* Styles */
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f5f7fa",
  },
  container: {
    paddingBottom: 100,
  },

  /* Modern Profile Header */
  profileHeaderContainer: {
    width: "100%",
    paddingTop: Platform.OS === "ios" ? 20 : 16,
    paddingBottom: 32,
    paddingHorizontal: 20,
    position: "relative",
    overflow: "hidden",
  },
  profileHeaderBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#f5f7fa",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  avatarSection: {
    alignItems: "center",
    zIndex: 1,
    marginTop: 8,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 20,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 4,
    borderColor: "#ffffff",
    backgroundColor: "#e8ecf1",
    shadowColor: "#04052F",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  avatarEditOverlay: {
    position: "absolute",
    bottom: -6,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  avatarEditBtn: {
    backgroundColor: "#04052F",
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  profileInfoSection: {
    alignItems: "center",
    width: "100%",
  },
  profileName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#04052F",
    letterSpacing: 0.2,
    marginBottom: 6,
    textAlign: "center",
  },
  profileSubtitle: {
    fontSize: 15,
    color: "#64748b",
    fontWeight: "500",
    marginBottom: 12,
    textAlign: "center",
  },
  roleBadge: {
    backgroundColor: "#f0f4f8",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  roleText: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "600",
    letterSpacing: 0.3,
  },

  /* Card */
  card: {
    width: "92%",
    alignSelf: "center",
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingTop: 24,
    paddingBottom: 24,
    paddingHorizontal: 20,
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  cardContent: {
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  rowLeft: {
    width: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  rowMiddle: {
    flex: 1,
    paddingHorizontal: 8,
  },
  rowLabel: {
    color: "#9ca3af",
    fontSize: 13,
  },
  rowValue: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 2,
  },
  editableValue: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 2,
    paddingVertical: 2,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: "#d1d5db",
  },
  rowRight: {
    width: 24,
    alignItems: "center",
  },
  chev: {
    color: "#c7c7c7",
    fontSize: 22,
  },
  rowDivider: {
    height: 1,
    backgroundColor: "#f1f1f1",
    marginLeft: 56,
  },

  changePwd: {
    marginTop: 12,
    paddingVertical: 6,
  },
  changePwdText: {
    color: "#04052F",
    fontWeight: "600",
  },

  actions: {
    marginTop: 18,
    alignItems: "center",
  },
  editBtnWrapper: {
    width: "100%",
  },
  editBtn: {
    paddingVertical: 12,
    borderRadius: 26,
    alignItems: "center",
    backgroundColor: "#04052F",
  },
  editBtnText: {
    color: "#fff",
    fontWeight: "700",
  },
  cancelEdit: {
    marginTop: 10,
  },
  cancelEditText: {
    color: "#6b7280",
    fontWeight: "600",
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  retryBtn: {
    backgroundColor: "#0f1b3a",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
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
});
