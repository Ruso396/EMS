// src/screens/EmployeeDashboard.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API, { UPLOADS_BASE_URL } from "../../utils/api";
import { Svg, Path, Circle, Rect, G, Defs, LinearGradient, Stop } from "react-native-svg";
import { useNavigation } from "@react-navigation/native";

/* ---------------- REMOVE HTML TAGS ---------------- */
const removeHtmlTags = (text = "") => {
  return text
    .replace(/<b>/g, "")
    .replace(/<\/b>/g, "")
    .trim();
};

/* ---------------- IMAGE URI HELPER ---------------- */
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

/* ---------------- SVG ICONS & COMPONENTS ---------------- */

// Status Indicator Icons
const StatusPresentIcon = () => (
  <Svg width={64} height={64} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="presentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#22c55e" stopOpacity="0.2" />
        <Stop offset="100%" stopColor="#16a34a" stopOpacity="0.1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="11" fill="url(#presentGradient)" />
    <Circle cx="12" cy="12" r="10" stroke="#22c55e" strokeWidth="2" fill="none" />
    <Circle cx="12" cy="12" r="6" fill="#22c55e" opacity="0.2" />
    <Path
      d="M9 12l2 2 4-4"
      stroke="#16a34a"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

const StatusAbsentIcon = () => (
  <Svg width={64} height={64} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="absentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#ef4444" stopOpacity="0.2" />
        <Stop offset="100%" stopColor="#dc2626" stopOpacity="0.1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="11" fill="url(#absentGradient)" />
    <Circle cx="12" cy="12" r="10" stroke="#ef4444" strokeWidth="2" fill="none" />
    <Circle cx="12" cy="12" r="6" fill="#ef4444" opacity="0.2" />
    <Path
      d="M8 8l8 8M16 8l-8 8"
      stroke="#dc2626"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const StatusPendingIcon = () => (
  <Svg width={64} height={64} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="pendingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#eab308" stopOpacity="0.2" />
        <Stop offset="100%" stopColor="#ca8a04" stopOpacity="0.1" />
      </LinearGradient>
    </Defs>
    <Circle cx="12" cy="12" r="11" fill="url(#pendingGradient)" />
    <Circle cx="12" cy="12" r="10" stroke="#eab308" strokeWidth="2" fill="none" />
    <Circle cx="12" cy="12" r="6" fill="#eab308" opacity="0.2" />
    <Path
      d="M12 8v4l3 2"
      stroke="#ca8a04"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

// Helper to determine status from text
const getStatusFromText = (text: string): "present" | "absent" | "pending" => {
  const lowerText = text.toLowerCase();
  if (lowerText.includes("present") || lowerText.includes("marked present")) {
    return "present";
  }
  if (lowerText.includes("absent") || lowerText.includes("marked absent")) {
    return "absent";
  }
  return "pending";
};

const IconClock = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 6v6l4 2"
      stroke="#fff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="12" r="10" stroke="#fff" strokeWidth="2" />
  </Svg>
);

const IconPresent = ({ size = 40 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M20 6L9 17l-5-5"
      stroke="#16a34a"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const IconAbsent = ({ size = 40 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M18 6L6 18M6 6l12 12"
      stroke="#dc2626"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const IconUser = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="7" r="4" stroke="#fff" strokeWidth="2" />
    <Path
      d="M5.5 21a6.5 6.5 0 0113 0"
      stroke="#fff"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
);

/* ---------------- MAIN SCREEN ---------------- */

export default function EmployeeDashboard() {
  const navigation = useNavigation<any>();

  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState<any>(null);
  const [dateTime, setDateTime] = useState(new Date());
  const [lastAttendance, setLastAttendance] = useState("");
  const [attendanceAction, setAttendanceAction] = useState<
    "present" | "absent" | null
  >(null);

  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const [summary, setSummary] = useState({
    present: 0,
    absent: 0,
    total: 0,
  });

  /* --------------- LIVE CLOCK --------------- */
  useEffect(() => {
    const t = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  /* --------------- FETCH DATA --------------- */
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem("user");
        const user = raw ? JSON.parse(raw) : null;
        const emp_id = user?.emp_id;

        if (!emp_id) return;

        setLoading(true);

        const emp = await API.get(`api/employee/get_one.php?emp_id=${emp_id}`);
        setEmployee(emp.data);

        const today = await API.post(
          "api/attendance/check_attendance.php",
          { emp_id }
        );
        setLastAttendance(today.data.message);

        const mon = await API.post(
          "api/attendance/get_monthlyattendance.php",
          { emp_id, month, year }
        );

        if (mon.data.status) {
          setSummary({
            present: mon.data.present_days,
            absent: mon.data.absent_days,
            total: mon.data.total_days,
          });
        } else {
          setSummary({ present: 0, absent: 0, total: 0 });
        }
      } catch (err) {
        console.warn("Dashboard Error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [month, year]);

  /* --------------- MARK ATTENDANCE --------------- */

  const refreshAttendanceStatus = async () => {
    if (!employee?.emp_id) return;
    try {
      const today = await API.post(
        "api/attendance/check_attendance.php",
        { emp_id: employee.emp_id }
      );
      setLastAttendance(today.data.message);
    } catch (err) {
      console.warn("Failed to refresh attendance:", err);
    }
  };

  const confirmMark = async () => {
    if (!attendanceAction || !employee) return;

    try {
      const res = await API.post("api/attendance/mark_attendance.php", {
        emp_id: employee.emp_id,
        first_name: employee.first_name,
        last_name: employee.last_name,
        status: attendanceAction,
      });

      Alert.alert("Success", res.data.message || "Attendance updated");
      setAttendanceAction(null);
      
      // Immediately refresh attendance status to disable buttons
      await refreshAttendanceStatus();
      
      // Also refresh monthly summary
      try {
        const mon = await API.post(
          "api/attendance/get_monthlyattendance.php",
          { emp_id: employee.emp_id, month, year }
        );
        if (mon.data.status) {
          setSummary({
            present: mon.data.present_days,
            absent: mon.data.absent_days,
            total: mon.data.total_days,
          });
        }
      } catch (err) {
        console.warn("Failed to refresh summary:", err);
      }
    } catch {
      Alert.alert("Error", "Unable to mark attendance");
    }
  };

  /* --------------- SCREEN UI --------------- */

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#101c3d" />
        <Text style={{ marginTop: 16, fontSize: 15, color: "#64748b" }}>
          Loading dashboard...
        </Text>
      </View>
    );
  }

  const statusType = getStatusFromText(removeHtmlTags(lastAttendance));
  const attendanceText = removeHtmlTags(lastAttendance);
  const isAttendanceMarked = statusType !== "pending";

  // Try both 'image' and 'photo' fields for employee profile image
  const employeeImageUri = getImageUri(employee?.image || employee?.photo || null);
  const employeeFullName = `${employee?.first_name || ""} ${employee?.last_name || ""}`.trim();

  // Format today's date
  const todayDate = new Date();
  const todayDateStr = todayDate.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <ScrollView 
      style={styles.root} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {/* ---------------- SIMPLIFIED HEADER ---------------- */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.userIcon}>
            {employeeImageUri ? (
              <Image
                source={{ uri: employeeImageUri }}
                style={styles.profileImage}
                resizeMode="cover"
                onError={() => {
                  // Fallback handled by placeholder
                }}
              />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <IconUser size={32} />
              </View>
            )}
          </View>

          <View style={styles.headerTextContainer}>
            <Text style={styles.welcome}>Welcome</Text>
            <Text style={styles.empName}>
              {employeeFullName}
            </Text>
            {employee?.emp_id && (
              <Text style={styles.empId}>{employee.emp_id}</Text>
            )}
          </View>
        </View>
      </View>

      {/* -------------- TODAY STATUS CARD -------------- */}
      <View style={styles.statusCard}>
        <View style={styles.statusCardHeader}>
          <Text style={styles.statusCardTitle}>Today's Attendance</Text>
          <Text style={styles.statusCardDate}>{todayDateStr}</Text>
        </View>
        <View style={styles.statusCardContent}>
          <View style={styles.statusIconContainer}>
            {statusType === "present" && <StatusPresentIcon />}
            {statusType === "absent" && <StatusAbsentIcon />}
            {statusType === "pending" && <StatusPendingIcon />}
          </View>
          <View style={styles.statusTextContainer}>
            <View style={styles.statusBadgeRow}>
              <View style={[
                styles.statusBadge,
                statusType === "present" && styles.statusBadgePresent,
                statusType === "absent" && styles.statusBadgeAbsent,
                statusType === "pending" && styles.statusBadgePending,
              ]}>
                <Text style={[
                  styles.statusBadgeText,
                  statusType === "present" && styles.statusBadgeTextPresent,
                  statusType === "absent" && styles.statusBadgeTextAbsent,
                  statusType === "pending" && styles.statusBadgeTextPending,
                ]}>
                  {statusType === "present" ? "✓ Present" : statusType === "absent" ? "✗ Absent" : "○ Not Marked"}
                </Text>
              </View>
            </View>
            <Text style={styles.statusDescription}>{attendanceText}</Text>
            {isAttendanceMarked && (
              <Text style={styles.statusNote}>Attendance already marked for today</Text>
            )}
          </View>
        </View>
      </View>

      {/* -------------- ENHANCED ACTION BUTTONS -------------- */}
      <View style={styles.actionWrap}>
        <TouchableOpacity
          style={[
            styles.presentBtn,
            isAttendanceMarked && styles.presentBtnDisabled,
            statusType === "present" && styles.presentBtnActive,
          ]}
          onPress={() => !isAttendanceMarked && setAttendanceAction("present")}
          activeOpacity={isAttendanceMarked ? 1 : 0.8}
          disabled={isAttendanceMarked}
        >
          <View style={[
            styles.btnIconContainer,
            isAttendanceMarked && styles.btnIconContainerDisabled,
          ]}>
            <IconPresent size={24} />
          </View>
          <Text style={[
            styles.actionText,
            isAttendanceMarked && styles.actionTextDisabled,
            statusType === "present" && styles.actionTextActive,
          ]}>
            {statusType === "present" ? "✓ Already Marked Present" : "✓ Mark Present"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.absentBtn,
            isAttendanceMarked && styles.absentBtnDisabled,
            statusType === "absent" && styles.absentBtnActive,
          ]}
          onPress={() => !isAttendanceMarked && setAttendanceAction("absent")}
          activeOpacity={isAttendanceMarked ? 1 : 0.8}
          disabled={isAttendanceMarked}
        >
          <View style={[
            styles.btnIconContainer,
            isAttendanceMarked && styles.btnIconContainerDisabled,
          ]}>
            <IconAbsent size={24} />
          </View>
          <Text style={[
            styles.actionText,
            isAttendanceMarked && styles.actionTextDisabled,
            statusType === "absent" && styles.actionTextActive,
          ]}>
            {statusType === "absent" ? "✗ Already Marked Absent" : "✗ Mark Absent"}
          </Text>
        </TouchableOpacity>

        {isAttendanceMarked && (
          <Text style={styles.attendanceHelperText}>
            Attendance already marked for today
          </Text>
        )}
      </View>

      {/* -------------- CONFIRM MODAL -------------- */}
      <Modal visible={!!attendanceAction} transparent animationType="fade">
        <View style={styles.modalBG}>
          <View style={styles.modalBox}>
            <View style={{ alignItems: "center", marginBottom: 20 }}>
              {attendanceAction === "present" ? (
                <IconPresent size={60} />
              ) : (
                <IconAbsent size={60} />
              )}

              <Text style={styles.modalTitle}>
                Confirm Mark{" "}
                {attendanceAction === "present" ? "Present" : "Absent"}?
              </Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setAttendanceAction(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirm}
                onPress={confirmMark}
              >
                <Text style={styles.modalConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f8fafc" },
  scrollContent: {
    paddingBottom: 100, // Extra padding to prevent footer overlap
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },

  /* PREMIUM COVER-STYLE HEADER */
  header: {
    backgroundColor: "#101c3d",
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  userIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 18,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.2)",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  profileImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  profileImagePlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextContainer: {
    flex: 1,
    justifyContent: "center",
    paddingRight: 8,
  },
  welcome: {
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "500",
    marginBottom: 8,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  empName: {
    fontSize: 26,
    color: "#fff",
    fontWeight: "800",
    letterSpacing: 0.2,
    marginBottom: 6,
    lineHeight: 32,
  },
  empId: {
    color: "#93c5fd",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.4,
  },

  /* REDESIGNED STATUS CARD */
  statusCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  statusCardHeader: {
    marginBottom: 18,
  },
  statusCardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.2,
    marginBottom: 4,
  },
  statusCardDate: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "500",
  },
  statusCardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  statusTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  statusLabel: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
    letterSpacing: 0.3,
    lineHeight: 26,
  },
  statusLabelPresent: {
    color: "#16a34a",
  },
  statusLabelAbsent: {
    color: "#dc2626",
  },
  statusLabelPending: {
    color: "#ca8a04",
  },
  statusDescription: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
    lineHeight: 20,
    marginTop: 8,
  },
  statusBadgeRow: {
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
    borderWidth: 2,
  },
  statusBadgePresent: {
    backgroundColor: "#dcfce7",
    borderColor: "#16a34a",
  },
  statusBadgeAbsent: {
    backgroundColor: "#fee2e2",
    borderColor: "#dc2626",
  },
  statusBadgePending: {
    backgroundColor: "#fef3c7",
    borderColor: "#ca8a04",
  },
  statusBadgeText: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  statusBadgeTextPresent: {
    color: "#166534",
  },
  statusBadgeTextAbsent: {
    color: "#991b1b",
  },
  statusBadgeTextPending: {
    color: "#854d0e",
  },
  statusNote: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "600",
    marginTop: 6,
    fontStyle: "italic",
  },

  /* ENHANCED ACTION BUTTONS */
  actionWrap: {
    flexDirection: "column",
    marginHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },
  presentBtn: {
    width: "100%",
    backgroundColor: "#f0fdf4",
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    borderWidth: 2,
    borderColor: "#bbf7d0",
    shadowColor: "#22c55e",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  presentBtnDisabled: {
    backgroundColor: "#f8fafc",
    borderColor: "#e2e8f0",
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  presentBtnActive: {
    backgroundColor: "#dcfce7",
    borderColor: "#16a34a",
    borderWidth: 3,
  },
  absentBtn: {
    width: "100%",
    backgroundColor: "#fef2f2",
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    borderWidth: 2,
    borderColor: "#fecaca",
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  absentBtnDisabled: {
    backgroundColor: "#f8fafc",
    borderColor: "#e2e8f0",
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  absentBtnActive: {
    backgroundColor: "#fee2e2",
    borderColor: "#dc2626",
    borderWidth: 3,
  },
  btnIconContainer: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  btnIconContainerDisabled: {
    opacity: 0.5,
  },
  actionText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.2,
  },
  actionTextDisabled: {
    color: "#94a3b8",
  },
  actionTextActive: {
    color: "#0f172a",
  },
  attendanceHelperText: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
    textAlign: "center",
    marginTop: 4,
    fontStyle: "italic",
  },


  modalBG: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    padding: 20,
  },
  modalBox: {
    backgroundColor: "#ffffff",
    padding: 28,
    borderRadius: 20,
    elevation: 8,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginTop: 16 },
  modalButtons: { flexDirection: "row", marginTop: 28, gap: 12 },
  modalCancel: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalCancelText: { fontWeight: "700", color: "#475569" },

  modalConfirm: {
    flex: 1,
    backgroundColor: "#101c3d",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  modalConfirmText: { fontWeight: "700", color: "#fff" },
});

