// src/screens/Attendance.tsx
import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Share,
} from "react-native";
import API from "../../utils/api";
import { Svg, Path } from "react-native-svg";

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

// Convert to Indian 12-hour format
const formatIndianTime = (timeStr?: string) => {
  if (!timeStr) return null;
  try {
    const [h, m] = timeStr.split(":");
    const date = new Date();
    date.setHours(Number(h), Number(m));
    return date.toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    });
  } catch {
    return timeStr;
  }
};

// SVG Icons
const ChevronLeftIcon = ({ size = 24, color = "#0f172a" }: { size?: number; color?: string }) => (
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

const ChevronRightIcon = ({ size = 24, color = "#0f172a" }: { size?: number; color?: string }) => (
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

const ExportIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);


/* ---------- EmployeeAttendanceCalendar Component ---------- */
type EmployeeAttendanceCalendarProps = {
  employeeId?: string;
  employeeName: string;
  month: number; // 0-11
  year: number;
  attendanceByDate: Record<string, "present" | "absent">; // key: "yyyy-mm-dd"
};

const EmployeeAttendanceCalendar = ({
  employeeName,
  month,
  year,
  attendanceByDate,
}: EmployeeAttendanceCalendarProps) => {
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  // Calculate days in month and starting weekday
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingWeekday = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.

  // Build calendar grid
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

  // Format date to ISO string
  const toISO = (day: number) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  // Check if date is in the future
  const isFuture = (day: number) => {
    const dateISO = toISO(day);
    return dateISO > todayISO;
  };

  // Get status for a date
  const getStatus = (day: number): "present" | "absent" | null => {
    const dateISO = toISO(day);
    return attendanceByDate[dateISO] || null;
  };

  return (
    <View style={calendarStyles.container}>
      {/* Month Header */}
      <Text style={calendarStyles.monthHeader}>
        {monthNames[month]} {year}
      </Text>

      {/* Weekday Labels */}
      <View style={calendarStyles.weekdayRow}>
        {["S", "M", "T", "W", "T", "F", "S"].map((day, idx) => (
          <View key={idx} style={calendarStyles.weekdayCell}>
            <Text style={calendarStyles.weekdayLabel}>{day}</Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={calendarStyles.calendarGrid}>
        {weeks.map((week, weekIdx) => (
          <View key={weekIdx} style={calendarStyles.weekRow}>
            {week.map((day, dayIdx) => {
              if (day === null) {
                return <View key={dayIdx} style={calendarStyles.dayCell} />;
              }

              const status = getStatus(day);
              const future = isFuture(day);
              const isToday = toISO(day) === todayISO;

              let cellStyle = calendarStyles.dayCell;
              let textStyle = calendarStyles.dayText;

              if (future) {
                // Future days - neutral
                cellStyle = [calendarStyles.dayCell, calendarStyles.dayCellFuture];
                textStyle = [calendarStyles.dayText, calendarStyles.dayTextFuture];
              } else if (status === "present") {
                // Present days - green
                cellStyle = [calendarStyles.dayCell, calendarStyles.dayCellPresent];
                textStyle = [calendarStyles.dayText, calendarStyles.dayTextPresent];
              } else if (status === "absent") {
                // Absent days - red
                cellStyle = [calendarStyles.dayCell, calendarStyles.dayCellAbsent];
                textStyle = [calendarStyles.dayText, calendarStyles.dayTextAbsent];
              } else {
                // No status - neutral
                cellStyle = [calendarStyles.dayCell, calendarStyles.dayCellNeutral];
                textStyle = [calendarStyles.dayText, calendarStyles.dayTextNeutral];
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
  );
};

const calendarStyles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  monthHeader: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    textAlign: "center",
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
  },
  weekdayLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  calendarGrid: {
    marginTop: 4,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 2,
    borderRadius: 8,
    minHeight: 36,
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
  dayText: {
    fontSize: 14,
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
    color: "#0f172a",
    fontWeight: "500",
  },
});

export default function AttendanceScreen() {
  const today = new Date();
  const [monthIndex, setMonthIndex] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [attendance, setAttendance] = useState({});
  const [dates, setDates] = useState<Date[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    generateDates(year, monthIndex);
    fetchAttendance();
  }, [monthIndex, year]);

  const generateDates = (y: number, m: number) => {
    const arr: Date[] = [];
    const d = new Date(y, m, 1);
    while (d.getMonth() === m) {
      arr.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    setDates(arr);
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const res = await API.post("api/attendance/get_attendance.php", {
        month: monthIndex + 1,
        year: year,
      });

      if (res.data?.status && Array.isArray(res.data.data)) {
        const mapped: any = {};
        res.data.data.forEach((item: any) => {
          const name = `${item.first_name} ${item.last_name}`;
          if (!mapped[name]) mapped[name] = {};
          mapped[name][item.date] = {
            status: item.status,
            time: item.time,
          };
        });
        setAttendance(mapped);
      } else setAttendance({});
    } catch (err) {
      Alert.alert("Error", "Unable to fetch attendance");
    }
    setLoading(false);
  };

  const nextMonth = () => {
    if (monthIndex === 11) {
      setMonthIndex(0);
      setYear((y) => y + 1);
    } else setMonthIndex((m) => m + 1);
  };

  const prevMonth = () => {
    if (monthIndex === 0) {
      setMonthIndex(11);
      setYear((y) => y - 1);
    } else setMonthIndex((m) => m - 1);
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const employees = Object.entries(attendance);
      let csvContent = "Employee Name,Date,Status,Time\n";

      employees.forEach(([name, records]: any) => {
        dates.forEach((d) => {
          const key = toISO(d);
          const rec = records[key];
          if (rec) {
            const dateStr = d.toLocaleDateString("en-US");
            const timeStr = rec.time ? formatIndianTime(rec.time) : "-";
            csvContent += `${name},${dateStr},${rec.status},${timeStr}\n`;
          }
        });
      });

      await Share.share({
        message: csvContent,
        title: `Attendance_${monthNames[monthIndex]}_${year}.csv`,
      });
    } catch (err) {
      Alert.alert("Error", "Failed to export attendance");
    } finally {
      setExporting(false);
    }
  };

  const employees = useMemo(() => Object.entries(attendance), [attendance]);

  const toISO = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0f172a" />
        <Text style={styles.loadingText}>Loading attendance...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Attendance</Text>
          <Text style={styles.subtitle}>
            {employees.length} {employees.length === 1 ? "employee" : "employees"}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.exportButton}
          onPress={handleExport}
          disabled={exporting || employees.length === 0}
          activeOpacity={0.8}
        >
          {exporting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <ExportIcon size={18} color="#ffffff" />
              <Text style={styles.exportButtonText}>Export</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Month Selector */}
      <View style={styles.monthSelector}>
        <TouchableOpacity
          onPress={prevMonth}
          style={styles.monthButton}
          activeOpacity={0.7}
        >
          <ChevronLeftIcon size={22} color="#0f172a" />
        </TouchableOpacity>

        <View style={styles.monthDisplay}>
          <CalendarIcon size={20} color="#2563eb" />
          <Text style={styles.monthText}>
            {monthNames[monthIndex]} {year}
          </Text>
        </View>

        <TouchableOpacity
          onPress={nextMonth}
          style={styles.monthButton}
          activeOpacity={0.7}
        >
          <ChevronRightIcon size={22} color="#0f172a" />
        </TouchableOpacity>
      </View>

      {/* Attendance List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {employees.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyTitle}>No attendance found</Text>
            <Text style={styles.emptyText}>
              No attendance records for {monthNames[monthIndex]} {year}
            </Text>
          </View>
        ) : (
          employees.map(([name, records]: any, i) => (
            <View key={i} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.employeeInfo}>
                  <View style={styles.employeeAvatar}>
                    <Text style={styles.avatarText}>
                      {name
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </Text>
                  </View>
                  <Text style={styles.empName} numberOfLines={1}>
                    {name}
                  </Text>
                </View>
              </View>

              {/* Attendance Calendar */}
              <EmployeeAttendanceCalendar
                employeeName={name}
                month={monthIndex}
                year={year}
                attendanceByDate={Object.keys(records).reduce((acc, date) => {
                  const rec = records[date];
                  if (rec?.status) {
                    const statusLower = rec.status.toLowerCase();
                    if (statusLower === "present" || statusLower === "absent") {
                      acc[date] = statusLower as "present" | "absent";
                    }
                  }
                  return acc;
                }, {} as Record<string, "present" | "absent">)}
              />
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    paddingTop: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  exportButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0f172a",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
    shadowColor: "#0f172a",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  exportButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
  },
  monthSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  monthButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  monthDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  monthText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  cardHeader: {
    marginBottom: 12,
  },
  employeeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  employeeAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#ffffff",
  },
  empName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
    flex: 1,
  },
  emptyBox: {
    paddingVertical: 60,
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 20,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
});
