// src/screens/EmployeeAttendance.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API, { UPLOADS_BASE_URL } from "../../utils/api";
import { Svg, Path } from "react-native-svg";
import { useNavigation } from "@react-navigation/native";

/* ---------- Types ---------- */
type Employee = {
  emp_id?: string;
  first_name?: string;
  last_name?: string;
  doj?: string;
  [k: string]: any;
};

type AttendanceRecord = {
  date: string; // YYYY-MM-DD
  status: string; // Present / Absent / ...
  time?: string;
  [k: string]: any;
};

/* ---------- Helpers ---------- */
const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const formatToISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const shortWeekday = (isoDateStr: string) => {
  try {
    // Ensure date created in local zone by appending time to avoid timezone shifting
    const dt = new Date(isoDateStr + "T00:00:00");
    return dt.toLocaleDateString(undefined, { weekday: "short" }); // e.g. Mon, Tue
  } catch {
    return "";
  }
};

/* ---------- Icons (react-native-svg) ---------- */
const ChevronLeft = ({ size = 24, color = "#0f172a" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 18l-6-6 6-6"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ChevronRight = ({ size = 24, color = "#0f172a" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18l6-6-6-6"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/* ---------- Component ---------- */
export default function EmployeeAttendanceScreen() {
  const navigation = useNavigation<any>();

  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth()); // 0-11
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const raw = await AsyncStorage.getItem("user");
        const user = raw ? JSON.parse(raw) : null;
        const emp_id = user?.emp_id;
        if (!emp_id) {
          setLoading(false);
          return;
        }

        // fetch employee detail
        try {
          const empRes = await API.get(`api/employee/get_one.php?emp_id=${emp_id}`);
          setEmployee(empRes.data);
        } catch (err) {
          console.warn("Employee fetch failed:", err);
        }

        // fetch attendance
        try {
          const attRes = await API.post("api/attendance/getone_attendance.php", { emp_id });
          if (attRes.data?.status && Array.isArray(attRes.data.data)) {
            setAttendanceData(attRes.data.data);
          } else {
            setAttendanceData([]);
          }
        } catch (err) {
          console.warn("Attendance fetch failed:", err);
          setAttendanceData([]);
        }
      } catch (err) {
        console.warn("AsyncStorage read error", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    // when month/year changes, you might want to refetch from server (optional)
    // Currently attendance fetched once for that employee; if backend requires month param, call API again here.
  }, [selectedMonth, selectedYear]);

  // Build month dates array
  const monthDates = useMemo(() => {
    const arr: Date[] = [];
    const d = new Date(selectedYear, selectedMonth, 1);
    while (d.getMonth() === selectedMonth) {
      arr.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return arr;
  }, [selectedMonth, selectedYear]);

  // Map attendanceData to days of current month
  const monthAttendance = useMemo(() => {
    return monthDates.map((d) => {
      const iso = formatToISODate(d);
      const rec = attendanceData.find((it) => it.date === iso);
      return {
        date: iso,
        day: shortWeekday(iso),
        status: rec?.status ?? "Not marked",
        time: rec?.time ?? undefined,
      };
    });
  }, [attendanceData, monthDates]);

  // Build calendar grid for current month
  const calendarGrid = useMemo(() => {
    const firstDay = new Date(selectedYear, selectedMonth, 1);
    const lastDay = new Date(selectedYear, selectedMonth + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingWeekday = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.

    const calendarDays: (number | null)[] = [];
    
    // Add empty cells for days before month starts
    for (let i = 0; i < startingWeekday; i++) {
      calendarDays.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      calendarDays.push(day);
    }

    // Group into weeks (7 days per row)
    const weeks: (number | null)[][] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
      weeks.push(calendarDays.slice(i, i + 7));
    }

    return weeks;
  }, [selectedMonth, selectedYear]);

  // Get attendance status for a specific day
  const getAttendanceStatus = (day: number): "present" | "absent" | null => {
    const iso = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const rec = attendanceData.find((it) => it.date === iso);
    if (!rec) return null;
    const statusLower = rec.status?.toLowerCase();
    if (statusLower === "present") return "present";
    if (statusLower === "absent") return "absent";
    return null;
  };

  // Check if date is in the future
  const isFutureDate = (day: number): boolean => {
    const today = new Date();
    const todayISO = formatToISODate(today);
    const dateISO = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return dateISO > todayISO;
  };

  // Check if date is today
  const isToday = (day: number): boolean => {
    const today = new Date();
    return (
      today.getDate() === day &&
      today.getMonth() === selectedMonth &&
      today.getFullYear() === selectedYear
    );
  };

  // Calculate summary stats (UI only)
  const summaryStats = useMemo(() => {
    let present = 0;
    let absent = 0;
    monthAttendance.forEach((item) => {
      const statusLower = item.status.toLowerCase();
      if (statusLower === "present") present++;
      else if (statusLower === "absent") absent++;
    });
    return { present, absent };
  }, [monthAttendance]);

  const prevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((y) => y - 1);
    } else setSelectedMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((y) => y + 1);
    } else setSelectedMonth((m) => m + 1);
  };

  const handleMarkAttendance = () => {
    // navigate to employee dashboard or marking screen
    navigation.navigate("EmployeeDashboard");
  };

  // Get profile image URI
  const getProfileImageUri = (): string => {
    if (!employee) return "https://i.pravatar.cc/150";
    const photo = employee.photo || employee.image;
    if (!photo) return "https://i.pravatar.cc/150";
    if (photo.startsWith("http://") || photo.startsWith("https://")) return photo;
    if (photo.startsWith("file://")) return photo;
    const cleanPath = photo.startsWith("/") ? photo.slice(1) : photo;
    return `${UPLOADS_BASE_URL}/${cleanPath}`;
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#101c3d" />
        <Text style={styles.loadingText}>Loading attendance...</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 1️⃣ Profile Header Section */}
        <View style={styles.profileHeader}>
          <View style={styles.profileImageContainer}>
            <Image
              source={{ uri: getProfileImageUri() }}
              style={styles.profileImage}
              resizeMode="cover"
            />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.attendanceTitle}>My Attendance</Text>
            <Text style={styles.employeeName}>
              {employee ? `${employee.first_name ?? ""} ${employee.last_name ?? ""}`.trim() : "Loading..."}
            </Text>
            <Text style={styles.employeeId}>ID: {employee?.emp_id ?? "-"}</Text>
          </View>
        </View>

        {/* 2️⃣ Calendar Section */}
        <View style={styles.calendarCard}>
          {/* Month Selector */}
          <View style={styles.monthSelector}>
            <TouchableOpacity
              style={styles.monthNavButton}
              onPress={prevMonth}
              activeOpacity={0.7}
            >
              <ChevronLeft size={22} color="#0f172a" />
            </TouchableOpacity>

            <Text style={styles.monthYearText}>
              {monthNames[selectedMonth]} {selectedYear}
            </Text>

            <TouchableOpacity
              style={styles.monthNavButton}
              onPress={nextMonth}
              activeOpacity={0.7}
            >
              <ChevronRight size={22} color="#0f172a" />
            </TouchableOpacity>
          </View>

          {/* Weekday Labels */}
          <View style={styles.weekdayRow}>
            {["S", "M", "T", "W", "T", "F", "S"].map((day, idx) => (
              <View key={idx} style={styles.weekdayCell}>
                <Text style={styles.weekdayLabel}>{day}</Text>
              </View>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {calendarGrid.map((week, weekIdx) => (
              <View key={weekIdx} style={styles.weekRow}>
                {week.map((day, dayIdx) => {
                  if (day === null) {
                    return <View key={dayIdx} style={styles.dayCell} />;
                  }

                  const status = getAttendanceStatus(day);
                  const future = isFutureDate(day);
                  const today = isToday(day);

                  let cellStyle = [styles.dayCell];
                  let textStyle = [styles.dayText];

                  if (future) {
                    cellStyle.push(styles.dayCellFuture);
                    textStyle.push(styles.dayTextFuture);
                  } else if (status === "present") {
                    cellStyle.push(styles.dayCellPresent);
                    textStyle.push(styles.dayTextPresent);
                  } else if (status === "absent") {
                    cellStyle.push(styles.dayCellAbsent);
                    textStyle.push(styles.dayTextAbsent);
                  } else {
                    cellStyle.push(styles.dayCellNeutral);
                    textStyle.push(styles.dayTextNeutral);
                  }

                  if (today) {
                    cellStyle.push(styles.dayCellToday);
                  }

                  return (
                    <View key={dayIdx} style={cellStyle}>
                      <Text style={textStyle}>{day}</Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </View>

        {/* 3️⃣ Summary Section */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Summary</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <View style={[styles.summaryBadge, styles.summaryBadgePresent]}>
                <Text style={styles.summaryBadgeText}>✓</Text>
              </View>
              <View style={styles.summaryTextContainer}>
                <Text style={styles.summaryLabel}>Present</Text>
                <Text style={styles.summaryValue}>{summaryStats.present} days</Text>
              </View>
            </View>
            <View style={styles.summaryItem}>
              <View style={[styles.summaryBadge, styles.summaryBadgeAbsent]}>
                <Text style={styles.summaryBadgeText}>✗</Text>
              </View>
              <View style={styles.summaryTextContainer}>
                <Text style={styles.summaryLabel}>Absent</Text>
                <Text style={styles.summaryValue}>{summaryStats.absent} days</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Mark Attendance Button */}
        <TouchableOpacity style={styles.markButton} onPress={handleMarkAttendance}>
          <Text style={styles.markButtonText}>Mark Today's Attendance</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: "#64748b",
    fontWeight: "500",
  },

  // Profile Header
  profileHeader: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  profileImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileImage: {
    width: "100%",
    height: "100%",
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  attendanceTitle: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  employeeName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  employeeId: {
    fontSize: 14,
    color: "#94a3b8",
    fontWeight: "500",
  },

  // Calendar Card
  calendarCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  monthNavButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  monthYearText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.3,
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  weekdayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  weekdayLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  calendarGrid: {
    marginTop: 4,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 3,
    borderRadius: 10,
    minHeight: 40,
  },
  dayCellPresent: {
    backgroundColor: "#dcfce7",
  },
  dayCellAbsent: {
    backgroundColor: "#fee2e2",
  },
  dayCellNeutral: {
    backgroundColor: "#f8fafc",
  },
  dayCellFuture: {
    backgroundColor: "transparent",
  },
  dayCellToday: {
    borderWidth: 2,
    borderColor: "#2563eb",
  },
  dayText: {
    fontSize: 15,
    fontWeight: "600",
  },
  dayTextPresent: {
    color: "#166534",
  },
  dayTextAbsent: {
    color: "#991b1b",
  },
  dayTextNeutral: {
    color: "#64748b",
  },
  dayTextFuture: {
    color: "#cbd5e1",
    fontWeight: "400",
  },

  // Summary Card
  summaryCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 16,
  },
  summaryItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  summaryBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  summaryBadgePresent: {
    backgroundColor: "#dcfce7",
  },
  summaryBadgeAbsent: {
    backgroundColor: "#fee2e2",
  },
  summaryBadgeText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  summaryTextContainer: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },

  // Mark Attendance Button
  markButton: {
    backgroundColor: "#101c3d",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#101c3d",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  markButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
