import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import API from "../../utils/api";
import { Svg, Path } from "react-native-svg";

type Employee = {
  id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  designation?: string;
  mobile?: string;
  state?: string;
  country?: string;
  city?: string;
  dob?: string;
  doj?: string;
  address?: string;
  photo?: any;
};

const EditEmployee: React.FC<any> = ({ navigation, route }) => {
  const employee: Employee = route?.params?.employee || {};
  const [form, setForm] = useState<Employee>(employee);
  const [photoPreview, setPhotoPreview] = useState(
    employee?.photo ? employee.photo : ""
  );

  const handleChange = (key: keyof Employee, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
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
      setForm((prev) => ({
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
  if (!employee?.id) {
    Alert.alert("Error", "Employee ID not found");
    return;
  }

  const formData = new FormData();
  formData.append("id", String(employee.id));

for (const key of Object.keys(form) as (keyof Employee)[]) {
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
      navigation.goBack();
    } else {
      Alert.alert("Failed", res.data.message || "Update failed");
    }
  } catch (err) {
    Alert.alert("Error", "Something went wrong");
    console.log(err);
  }
};

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Edit Employee Details</Text>
      </View>

      {/* Profile Image */}
      <View style={styles.center}>
        <View style={styles.imageWrap}>
          <Image
            source={{ uri: photoPreview || "https://i.pravatar.cc/100" }}
            style={styles.profileImage}
          />

          {/* Camera SVG */}
          <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
              <Path
                d="M3 7h3l2-2h6l2 2h3v11a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
                stroke="#fff"
                strokeWidth={2}
              />
              <Path d="M12 15a2 2 0 100-4 2 2 0 000 4z" fill="#fff" />
            </Svg>
          </TouchableOpacity>
        </View>
      </View>

      {/* Form Fields */}
      <View style={styles.form}>
        {renderInput("First Name", "first_name", form.first_name, handleChange)}
        {renderInput("Last Name", "last_name", form.last_name, handleChange)}
        {renderInput("Email", "email", form.email, handleChange)}
        {renderInput("Mobile", "mobile", form.mobile, handleChange)}
        {renderInput("Designation", "designation", form.designation, handleChange)}
        {renderInput("City", "city", form.city, handleChange)}
        {renderInput("State", "state", form.state, handleChange)}
        {renderInput("Country", "country", form.country, handleChange)}
        {renderInput("Date of Birth", "dob", form.dob, handleChange)}
        {renderInput("Joining Date", "doj", form.doj, handleChange)}
        {renderTextarea("Address", "address", form.address, handleChange)}
      </View>

      {/* Buttons */}
      <View style={styles.btnRow}>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.btnText}>Save</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.btnText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const renderInput = (
  label: string,
  key: keyof Employee,
  value: string | undefined,
  onChange: any
) => (
  <View style={styles.inputWrap}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={styles.input}
      value={value || ""}
      onChangeText={(t) => onChange(key, t)}
    />
  </View>
);

const renderTextarea = (
  label: string,
  key: keyof Employee,
  value: string | undefined,
  onChange: any
) => (
  <View style={styles.inputWrap}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={[styles.input, styles.textarea]}
      multiline
      value={value || ""}
      onChangeText={(t) => onChange(key, t)}
    />
  </View>
);

/* STYLES */
const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f8fafc",
    paddingBottom: 32,
  },
  header: {
    backgroundColor: "#101c3d",
    paddingVertical: 20,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: "#101c3d",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  headerText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  center: { 
    alignItems: "center", 
    marginBottom: 28,
  },
  imageWrap: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 5,
    borderColor: "#ffffff",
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
    right: -4,
    bottom: -4,
    backgroundColor: "#101c3d",
    padding: 10,
    borderRadius: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  form: {},
  inputWrap: { marginBottom: 20 },
  label: { 
    marginBottom: 8, 
    fontWeight: "600",
    fontSize: 14,
    color: "#475569",
    letterSpacing: 0.2,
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  textarea: { 
    height: 100,
    textAlignVertical: "top",
  },

  btnRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 28,
    gap: 16,
  },
  saveBtn: {
    backgroundColor: "#16a34a",
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 28,
    shadowColor: "#16a34a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  cancelBtn: {
    backgroundColor: "#dc2626",
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 28,
    shadowColor: "#dc2626",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  btnText: { 
    color: "#fff", 
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.3,
  },
});

export default EditEmployee;
