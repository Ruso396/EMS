// src/screens/AdminEmployeeProfile.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Dimensions,
} from "react-native";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import API, { UPLOADS_BASE_URL } from "../../utils/api";
import { Svg, Path, G, Rect, Circle } from "react-native-svg";

type RootStackParamList = {
  AdminEmployeeProfile: { emp_id: string | number };
};

type ProfileRouteProp = RouteProp<RootStackParamList, "AdminEmployeeProfile">;

type Employee = {
  emp_id?: string;
  first_name?: string;
  last_name?: string;
  photo?: string | null;
  email?: string;
  mobile?: string;
  designation?: string;
  dob?: string;
  doj?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  [key: string]: any;
};

const windowWidth = Dimensions.get("window").width;

const AdminEmployeeProfile: React.FC = () => {
  const route = useRoute<ProfileRouteProp>();
  const navigation = useNavigation();
  const { emp_id } = route.params;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [imgError, setImgError] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;
    const fetchEmployee = async () => {
      setLoading(true);
      try {
        // matches your original endpoint: api/employee/get_one.php?emp_id=...
        const res = await API.get(`api/employee/get_one.php`, {
          params: { emp_id },
        });
        // adapt depending on backend response shape:
        // if backend returns { data: {...} } — axios already gives res.data
        // If backend returns object directly, use res.data
        if (!mounted) return;
        // Try common shapes:
        // 1) res.data.employee
        // 2) res.data (employee object)
        // 3) res.data[0]
        let payload = res.data;
        if (payload && payload.employee) payload = payload.employee;
        if (Array.isArray(payload) && payload.length) payload = payload[0];
        setEmployee(payload ?? null);
      } catch (err) {
        console.error("Error fetching profile:", err);
        Alert.alert("Error", "Failed to fetch profile. Check network or server.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchEmployee();
    return () => {
      mounted = false;
    };
  }, [emp_id]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!employee) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Profile not found</Text>
      </View>
    );
  }

  const imageUri =
    employee.photo && !imgError ? `${UPLOADS_BASE_URL}${employee.photo}` : undefined;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarWrap}>
          <Image
            source={
              imageUri
                ? { uri: imageUri }
                : { uri: "https://i.pravatar.cc/300" } // fallback
            }
            style={styles.avatar}
            onError={() => setImgError(true)}
            resizeMode="cover"
          />
        </View>
        <Text style={styles.name}>
          {employee.first_name ?? ""} {employee.last_name ?? ""}
        </Text>
        <Text style={styles.empId}>{employee.emp_id}</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.updateBtn}
          onPress={() =>
            // go to edit screen — make sure your navigator has this route & params
            // @ts-ignore
            navigation.navigate("AdminEmployeeEdit" as never, { emp_id } as never)
          }
        >
          <Text style={styles.updateBtnText}>Update Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Details */}
      <View style={styles.detailsWrap}>
        <InfoCard
          icon={<EnvelopeIcon />}
          label="Email"
          value={employee.email}
        />
        <InfoCard
          icon={<PhoneIcon />}
          label="Mobile No"
          value={employee.mobile}
        />
        <InfoCard
          icon={<BriefcaseIcon />}
          label="Designation"
          value={employee.designation}
        />
        <InfoCard
          icon={<CakeIcon />}
          label="Date of Birth"
          value={employee.dob}
        />
        <InfoCard
          icon={<CalendarIcon />}
          label="Date of Joining"
          value={employee.doj}
        />
        <InfoCard icon={<GlobeIcon />} label="Country" value={employee.country} />
        <InfoCard icon={<MarkerIcon />} label="State" value={employee.state} />
        <InfoCard icon={<MarkerIcon />} label="City" value={employee.city} />
        <InfoCard
          icon={<HomeIcon />}
          label="Address"
          value={employee.address}
          fullWidth
        />
      </View>
    </ScrollView>
  );
};

export default AdminEmployeeProfile;

/* ---- Info Card Component ---- */
const InfoCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  fullWidth?: boolean;
}> = ({ icon, label, value, fullWidth = false }) => {
  return (
    <View style={[styles.infoCard, fullWidth ? styles.infoCardFull : null]}>
      <View style={styles.iconWrap}>{icon}</View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value ?? "N/A"}</Text>
      </View>
    </View>
  );
};

/* ---- SVG Icon Components (react-native-svg only) ----
   Simple minimal icons — you can tweak paths if you want different shapes.
*/

const EnvelopeIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M3 6.5h18v11H3z" stroke="#2b6cb0" strokeWidth={1.4} strokeLinejoin="round" />
    <Path d="M21 6.5l-9 6-9-6" stroke="#2b6cb0" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const PhoneIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12 1.05.4 2.07.84 3.02a2 2 0 0 1-.45 2.11L8.91 11.09a16 16 0 0 0 6 6l1.24-1.24a2 2 0 0 1 2.11-.45c.95.44 1.97.72 3.02.84A2 2 0 0 1 22 16.92z" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const BriefcaseIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M2 7h20v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7z" stroke="#2b6cb0" strokeWidth={1.2} strokeLinejoin="round" />
    <Path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const CakeIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M12 2v3" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" />
    <Path d="M7 12v6h10v-6" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M3 9h18v3H3z" stroke="#2b6cb0" strokeWidth={1.2} strokeLinejoin="round" />
  </Svg>
);

const CalendarIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M3 8h18M16 2v4M8 2v4M21 6v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const GlobeIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke="#2b6cb0" strokeWidth={1.2} />
    <Path d="M2 12h20M12 2c2.5 3 2.5 7 0 10-2.5 3-2.5 7 0 10" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const MarkerIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M12 21s-6-5.334-6-10a6 6 0 1 1 12 0c0 4.666-6 10-6 10z" stroke="#2b6cb0" strokeWidth={1.2} strokeLinejoin="round" />
    <Path d="M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const HomeIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path d="M3 11L12 3l9 8" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M5 11v8a1 1 0 0 0 1 1h3v-6h6v6h3a1 1 0 0 0 1-1v-8" stroke="#2b6cb0" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/* ---- Styles ---- */
const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
    backgroundColor: "#f8fafc",
    alignItems: "center",
  },
  header: {
    width: "100%",
    backgroundColor: "#0f1b3a",
    alignItems: "center",
    paddingVertical: 22,
    paddingHorizontal: 18,
  },
  avatarWrap: {
    borderRadius: 999,
    overflow: "hidden",
    borderWidth: 4,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  avatar: {
    width: 140,
    height: 140,
  },
  name: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  empId: {
    color: "#dbeafe",
    marginTop: 4,
  },
  updateBtn: {
    marginTop: 12,
    backgroundColor: "#10b981",
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  updateBtnText: {
    color: "#fff",
    fontWeight: "600",
  },

  detailsWrap: {
    width: windowWidth > 900 ? 900 : "95%",
    marginTop: -20,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e6edf6",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 20,
    elevation: 2,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12 as any, // TS annoyance: gap not in RN style — but most RN versions ignore; using padding to separate anyway
    padding: 12,
    backgroundColor: "#f8fafc",
    borderRadius: 8,
    marginBottom: 10,
  },
  infoCardFull: {
    // full width card appearance
    marginBottom: 0,
  },
  iconWrap: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "600",
  },

  centered: {
    flex: 1,
    minHeight: 200,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    width: "100%",
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    marginTop: 12,
    color: "#374151",
  },
});
