// src/screens/EditProfileScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import API from "../../utils/api";
import { Svg, Path, Circle } from "react-native-svg";

type RootStackParamList = {
  EditProfile: { admin?: Record<string, any> } | undefined;
  // add other route names as needed in your navigator types
};

type EditProfileRouteProp = RouteProp<RootStackParamList, "EditProfile">;

const EditProfileScreen: React.FC = () => {
  const route = useRoute<EditProfileRouteProp>();
  const navigation = useNavigation();
  const admin = route.params?.admin;

  // form state
  const [form, setForm] = useState({
    id: admin?.id ?? "",
    name: admin?.name ?? "",
    email: admin?.email ?? "",
    phone: admin?.phone ?? "",
    location: admin?.location ?? "",
    office_opening_date: admin?.office_opening_date ?? "",
    role: admin?.role ?? "",
    existing_image: admin?.image ?? "",
  });

  // picked image meta for upload
  const [pickedImage, setPickedImage] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loadingPermissions, setLoadingPermissions] = useState(false);

  useEffect(() => {
    // request media permission (gallery)
    (async () => {
      if (Platform.OS !== "web") {
        setLoadingPermissions(true);
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        setLoadingPermissions(false);
        if (status !== "granted") {
          Alert.alert("Permission required", "Please allow gallery access to upload a profile image.");
        }
      }
    })();
  }, []);

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const pickImage = async () => {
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
      const name = asset.fileName ?? uri.split("/").pop() ?? `photo_${Date.now()}.jpg`;
      const ext = name.split(".").pop()?.toLowerCase() ?? "jpg";
      const type = ext === "png" ? "image/png" : "image/jpeg";

      setPickedImage({ uri, name, type });
    } catch (err) {
      console.error("pickImage error", err);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const handleSubmit = async () => {
    setUploading(true);
    try {
      const data = new FormData();

      // Append fields (string)
      data.append("id", form.id ?? "");
      data.append("name", form.name ?? "");
      data.append("email", form.email ?? "");
      data.append("phone", form.phone ?? "");
      data.append("location", form.location ?? "");
      data.append("office_opening_date", form.office_opening_date ?? "");
      data.append("role", form.role ?? "");

      // image: if user picked new image, append file; otherwise append existing_image so backend can keep it
      if (pickedImage) {
        // For React Native / Expo FormData, append file object { uri, name, type }
        data.append("image", {
          uri: pickedImage.uri,
          name: pickedImage.name,
          type: pickedImage.type,
        } as any);
      } else {
        data.append("existing_image", form.existing_image ?? "");
      }

      // send request
      const res = await API.post("api/admin/update.php", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const resData = res.data;
      if (resData && resData.status) {
        Alert.alert("Success", "Profile updated successfully");
        // if backend returned updated image path, update local state
        if (!pickedImage && resData.image) {
          setForm((p) => ({ ...p, existing_image: resData.image }));
        }
        // navigate back to admin profile - adjust name if your navigator uses different route
        // @ts-ignore
        navigation.navigate("AdminProfile");
      } else {
        Alert.alert("Update failed", String(resData?.message ?? "Please try again"));
      }
    } catch (err) {
      console.error("update error", err);
      Alert.alert("Error", "Something went wrong while updating profile");
    } finally {
      setUploading(false);
    }
  };

  const displayUri = pickedImage?.uri ?? form.existing_image ?? undefined;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.title}>Edit Profile</Text>

        {/* Profile image */}
        <View style={styles.avatarRow}>
          <View style={styles.avatarWrap}>
            {displayUri ? (
              <Image source={{ uri: displayUri }} style={styles.avatar} />
            ) : (
              <View style={styles.placeholder}>
                <Text style={styles.placeholderText}>No Image</Text>
              </View>
            )}

            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path d="M3 7h3l2-2h6l2 2h3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
                <Circle cx="12" cy="13" r="3" stroke="#fff" strokeWidth={1.4} />
              </Svg>
            </TouchableOpacity>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionBtn} onPress={pickImage} disabled={loadingPermissions}>
              <Text style={styles.actionBtnText}>{loadingPermissions ? "Allow perms..." : "Choose"}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { marginTop: 8 }]}
              onPress={async () => {
                // open camera
                const { status } = await ImagePicker.requestCameraPermissionsAsync();
                if (status !== "granted") {
                  Alert.alert("Permission required", "Camera permission is required to take photo.");
                  return;
                }
                const res = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.8 });
                if (res.canceled) return;
                const asset = res.assets && res.assets[0];
                if (!asset?.uri) return;
                const uri = asset.uri;
                const name = asset.fileName ?? uri.split("/").pop() ?? `photo_${Date.now()}.jpg`;
                const ext = name.split(".").pop()?.toLowerCase() ?? "jpg";
                const type = ext === "png" ? "image/png" : "image/jpeg";
                setPickedImage({ uri, name, type });
              }}
            >
              <Text style={styles.actionBtnText}>Camera</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Hidden input equivalent handled by state */}

        {/* Form fields */}
        <View style={styles.form}>
          <Input label="Name" value={form.name} onChangeText={(v) => handleChange("name", v)} />
          <Input label="Email" value={form.email} keyboardType="email-address" onChangeText={(v) => handleChange("email", v)} />
          <Input label="Phone" value={form.phone} keyboardType="phone-pad" onChangeText={(v) => handleChange("phone", v)} />
          <Input label="Location" value={form.location} onChangeText={(v) => handleChange("location", v)} />
          <Input label="Office Open Date (YYYY-MM-DD)" value={form.office_opening_date} onChangeText={(v) => handleChange("office_opening_date", v)} />
          <Input label="Role" value={form.role} onChangeText={(v) => handleChange("role", v)} />
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={uploading}>
          {uploading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Update Profile</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default EditProfileScreen;

/* --------------------------------------
   Small Input component & styles
---------------------------------------*/
const Input: React.FC<{
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: any;
}> = ({ label, value, onChangeText, keyboardType = "default" }) => (
  <View style={{ marginBottom: 12 }}>
    <Text style={styles.label}>{label}</Text>
    <TextInput style={styles.input} value={value} onChangeText={onChangeText} keyboardType={keyboardType} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    padding: 18,
    alignItems: "center",
    backgroundColor: "#eef7ff",
    paddingBottom: 40,
  },
  card: {
    width: "100%",
    maxWidth: 760,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 12,
    color: "#0f172a",
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  avatarWrap: {
    width: 110,
    height: 110,
    borderRadius: 999,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#fff",
    backgroundColor: "#e6eefb",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    color: "#94a3b8",
  },
  cameraBtn: {
    position: "absolute",
    right: -8,
    bottom: -8,
    backgroundColor: "#0f172a",
    padding: 8,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "#fff",
  },
  actions: {
    marginLeft: 16,
  },
  actionBtn: {
    backgroundColor: "#0f172a",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  actionBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  form: {
    marginTop: 8,
  },
  label: {
    marginBottom: 6,
    color: "#334155",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  submitBtn: {
    marginTop: 16,
    backgroundColor: "#0f172a",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontWeight: "700",
  },
});
