// src/screens/AdminEmployeeEdit.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  KeyboardTypeOptions,
} from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import API, { UPLOADS_BASE_URL } from "../../utils/api";
import { Svg, Path, Circle } from "react-native-svg";

type RootStackParamList = {
  AdminEmployeeEdit: { emp_id: string | number };
  AdminEmployeeProfile: { emp_id: string | number };
};

type RouteProps = RouteProp<RootStackParamList, "AdminEmployeeEdit">;

type Employee = {
  id?: string | number;
  emp_id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  mobile?: string;
  designation?: string;
  dob?: string;
  doj?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  photo?: string | null;
};

type PickedImage = {
  uri: string;
  name: string;
  type: string;
};

type FormState = {
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  designation: string;
  dob: string;
  doj: string;
  country: string;
  state: string;
  city: string;
  address: string;
};

const AdminEmployeeEdit: React.FC = () => {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation();
  const { emp_id } = route.params;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [uploading, setUploading] = useState<boolean>(false);
  const [pickedImage, setPickedImage] = useState<PickedImage | null>(null);

  const [form, setForm] = useState<FormState>({
    first_name: "",
    last_name: "",
    email: "",
    mobile: "",
    designation: "",
    dob: "",
    doj: "",
    country: "",
    state: "",
    city: "",
    address: "",
  });

  // FETCH EMPLOYEE
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await API.get("api/employee/get_one.php", {
          params: { emp_id },
        });

        let e: any = res.data;
        if (e.employee) e = e.employee;
        if (Array.isArray(e)) e = e[0];

        setEmployee(e as Employee);

        setForm({
          first_name: e.first_name ?? "",
          last_name: e.last_name ?? "",
          email: e.email ?? "",
          mobile: e.mobile ?? "",
          designation: e.designation ?? "",
          dob: e.dob ?? "",
          doj: e.doj ?? "",
          country: e.country ?? "",
          state: e.state ?? "",
          city: e.city ?? "",
          address: e.address ?? "",
        });
      } catch {
        Alert.alert("Error", "Unable to fetch employee.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [emp_id]);

  // REQUEST GALLERY PERMISSION
  useEffect(() => {
    (async () => {
      if (Platform.OS !== "web") {
        const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (p.status !== "granted") {
          Alert.alert("Permission", "Allow gallery access.");
        }
      }
    })();
  }, []);

  // IMAGE PICKER
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
      allowsEditing: true,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (result.canceled) return;

    const asset = result.assets[0];

    const uri = asset.uri;
    const name =
      asset.fileName ?? uri.split("/").pop() ?? `photo_${Date.now()}.jpg`;
    const ext = name.split(".").pop()?.toLowerCase();
    const type = ext === "png" ? "image/png" : "image/jpeg";

    setPickedImage({ uri, name, type });
  };

  const takePhoto = async () => {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (p.status !== "granted") {
      Alert.alert("Permission", "Camera permission required.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    const uri = asset.uri;
    const name = uri.split("/").pop() ?? `photo_${Date.now()}.jpg`;
    const ext = name.split(".").pop()?.toLowerCase();
    const type = ext === "png" ? "image/png" : "image/jpeg";

    setPickedImage({ uri, name, type });
  };

  // HANDLE INPUT CHANGE
  const handleChange = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // SUBMIT FORM
  const handleSubmit = async () => {
    if (!employee) return;

    setUploading(true);
    try {
      const fd = new FormData();

      fd.append("id", String(employee.id ?? employee.emp_id ?? emp_id));

      (Object.keys(form) as (keyof FormState)[]).forEach((k) => {
        fd.append(k, form[k]);
      });

      if (pickedImage) {
        fd.append("upload", {
          uri: pickedImage.uri,
          name: pickedImage.name,
          type: pickedImage.type,
        } as any);
      }

      const res = await API.post("api/employee/update.php", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if ((res.data as any).status) {
        Alert.alert("Success", "Employee updated!");
        // navigation type is generic, so cast to any for route name here
        (navigation as any).navigate("AdminEmployeeProfile", { emp_id });
      } else {
        Alert.alert("Failed", (res.data as any).message ?? "Try again.");
      }
    } catch {
      Alert.alert("Error", "Something went wrong");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text>Loading...</Text>
      </View>
    );
  }

  const displayUri =
    pickedImage?.uri ??
    (employee?.photo ? `${UPLOADS_BASE_URL}${employee.photo}` : undefined);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Edit Employee</Text>
      </View>

      <View style={styles.card}>
        {/* IMAGE */}
        <View style={styles.imageRow}>
          <View style={styles.avatarWrap}>
            <Image
              source={
                displayUri
                  ? { uri: displayUri }
                  : require("../assets/default-avatar.png")
              }
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
              <CameraSvg />
            </TouchableOpacity>
          </View>

          <View style={{ marginLeft: 16 }}>
            <TouchableOpacity style={styles.smallBtn} onPress={pickImage}>
              <Text style={styles.smallBtnText}>Choose</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.smallBtn, { marginTop: 10 }]}
              onPress={takePhoto}
            >
              <Text style={styles.smallBtnText}>Camera</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FORM FIELDS */}
        <View style={styles.grid}>
          <Input
            label="First Name"
            value={form.first_name}
            onChangeText={(t) => handleChange("first_name", t)}
          />
          <Input
            label="Last Name"
            value={form.last_name}
            onChangeText={(t) => handleChange("last_name", t)}
          />
          <Input
            label="Email"
            keyboardType="email-address"
            value={form.email}
            onChangeText={(t) => handleChange("email", t)}
          />
          <Input
            label="Mobile"
            keyboardType="phone-pad"
            value={form.mobile}
            onChangeText={(t) => handleChange("mobile", t)}
          />
          <Input
            label="Designation"
            value={form.designation}
            onChangeText={(t) => handleChange("designation", t)}
          />
          <Input
            label="DOB YYYY-MM-DD"
            value={form.dob}
            onChangeText={(t) => handleChange("dob", t)}
          />
          <Input
            label="DOJ YYYY-MM-DD"
            value={form.doj}
            onChangeText={(t) => handleChange("doj", t)}
          />
          <Input
            label="Country"
            value={form.country}
            onChangeText={(t) => handleChange("country", t)}
          />
          <Input
            label="State"
            value={form.state}
            onChangeText={(t) => handleChange("state", t)}
          />
          <Input
            label="City"
            value={form.city}
            onChangeText={(t) => handleChange("city", t)}
          />
        </View>

        {/* ADDRESS */}
        <Text style={styles.label}>Address</Text>
        <TextInput
          value={form.address}
          onChangeText={(t) => handleChange("address", t)}
          style={[styles.input, { height: 90 }]}
          multiline
        />

        {/* SUBMIT */}
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          {uploading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Update Employee</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default AdminEmployeeEdit;

// COMPONENTS
type InputProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: KeyboardTypeOptions;
};

const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  keyboardType = "default",
}) => (
  <View style={{ marginBottom: 10 }}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      keyboardType={keyboardType}
    />
  </View>
);

const CameraSvg: React.FC = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 7h3l2-2h6l2 2h3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"
      stroke="#fff"
      strokeWidth={1.5}
    />
    <Circle cx={12} cy={13} r={3} stroke="#fff" strokeWidth={1.5} />
  </Svg>
);

// STYLES
const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    backgroundColor: "#eef3f9",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#0f1b3a",
    width: "100%",
    padding: 16,
    marginBottom: 10,
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: "#fff",
    width: "95%",
    borderRadius: 12,
    padding: 16,
  },
  imageRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarWrap: {
    width: 120,
    height: 120,
    borderRadius: 100,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#fff",
    position: "relative",
  },
  avatar: { width: "100%", height: "100%" },
  cameraBtn: {
    position: "absolute",
    bottom: -8,
    right: -8,
    backgroundColor: "#0f1b3a",
    padding: 9,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#fff",
  },
  smallBtn: {
    backgroundColor: "#0f1b3a",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  smallBtnText: {
    color: "#fff",
    fontWeight: "500",
  },
  grid: {
    marginTop: 20,
  },
  label: {
    marginBottom: 6,
    fontSize: 14,
    color: "#333",
  },
  input: {
    backgroundColor: "#fff",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  submitBtn: {
    marginTop: 20,
    backgroundColor: "#0f1b3a",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  centered: {
    flex: 1,
    minHeight: 200,
    justifyContent: "center",
    alignItems: "center",
  },
});
