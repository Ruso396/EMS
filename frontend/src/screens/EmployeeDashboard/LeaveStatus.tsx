import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../utils/api";
import { Svg, Path } from "react-native-svg";

/* ================= SVG ICONS ================= */

const LeftArrow = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24">
    <Path
      d="M15 18l-6-6 6-6"
      stroke="#64748b"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const RightArrow = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24">
    <Path
      d="M9 6l6 6-6 6"
      stroke="#64748b"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Header Icon
const StatusIcon = ({ size = 32, color = "#2563eb" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

// Calendar Icon for Dates
const CalendarIcon = ({ size = 16, color = "#64748b" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

// Clock Icon for Applied Date
const ClockIcon = ({ size = 14, color = "#94a3b8" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

/* ===================== MAIN ===================== */

export default function LeaveStatus() {
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const [employeeName, setEmployeeName] = useState<string>("");
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const leavesPerPage = 8;

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const raw = await AsyncStorage.getItem("user");
    const user = raw ? JSON.parse(raw) : null;

    if (user?.emp_id) {
      setEmployeeId(user.emp_id);
      setEmployeeName(`${user.first_name} ${user.last_name}`);
      fetchLeaves(user.emp_id);
    }
  };

  const fetchLeaves = async (emp_id: string) => {
    setLoading(true);
    try {
      const res = await API.get(`api/leave/get.php?employee_id=${emp_id}`);

      if (res.data.status === "success") {
        const sorted = res.data.data.sort((a: any, b: any) => b.id - a.id);
        setLeaves(sorted);
      } else {
        setLeaves([]);
      }
    } catch (err) {
      console.log("Leave fetch error:", err);
    }
    setLoading(false);
  };

  const totalPages = Math.ceil(leaves.length / leavesPerPage);

  const currentLeaves = leaves.slice(
    (currentPage - 1) * leavesPerPage,
    currentPage * leavesPerPage
  );

  const statusColor = (s: string) => {
    if (s === "Approved") return { bg: "#dcfce7", text: "#15803d", border: "#86efac" };
    if (s === "Rejected") return { bg: "#fee2e2", text: "#b91c1c", border: "#fca5a5" };
    return { bg: "#fef9c3", text: "#b45309", border: "#fde047" }; // Pending
  };

  return (
    <View style={styles.root}>
      {/* Simple Page Heading */}
      <View style={styles.pageHeading}>
        <StatusIcon size={24} color="#2563eb" />
        <Text style={styles.pageTitle}>Leave Status</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Loading leave records...</Text>
        </View>
      ) : (
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={true}
          bounces={true}
        >
          {currentLeaves.length > 0 ? (
            <>
              {currentLeaves.map((leave) => {
                const colors = statusColor(leave.status);
                return (
                  <View key={leave.id} style={styles.card}>
                    {/* Card Header with Status Badge */}
                    <View style={styles.cardHeader}>
                      <View style={styles.leaveTypeContainer}>
                        <Text style={styles.leaveTypeLabel}>Leave Type</Text>
                        <Text style={styles.leaveTypeValue}>{leave.leave_type}</Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          {
                            backgroundColor: colors.bg,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <Text style={[styles.statusText, { color: colors.text }]}>
                          {leave.status}
                        </Text>
                      </View>
                    </View>

                    {/* Date Range */}
                    <View style={styles.dateSection}>
                      <View style={styles.dateRow}>
                        <CalendarIcon size={16} color="#64748b" />
                        <View style={styles.dateContent}>
                          <Text style={styles.dateLabel}>From</Text>
                          <Text style={styles.dateValue}>{leave.leave_from}</Text>
                        </View>
                      </View>
                      <View style={styles.dateArrow}>
                        <Text style={styles.dateArrowText}>→</Text>
                      </View>
                      <View style={styles.dateRow}>
                        <CalendarIcon size={16} color="#64748b" />
                        <View style={styles.dateContent}>
                          <Text style={styles.dateLabel}>To</Text>
                          <Text style={styles.dateValue}>{leave.leave_to}</Text>
                        </View>
                      </View>
                    </View>

                    {/* Reason Section */}
                    {leave.reason && (
                      <View style={styles.reasonSection}>
                        <Text style={styles.reasonLabel}>Reason</Text>
                        <Text style={styles.reasonText}>{leave.reason}</Text>
                      </View>
                    )}
                  </View>
                );
              })}

              {/* Pagination */}
              {leaves.length > leavesPerPage && (
                <View style={styles.pagination}>
                  <TouchableOpacity
                    disabled={currentPage === 1}
                    onPress={() => setCurrentPage((p) => p - 1)}
                    style={[
                      styles.pageBtn,
                      currentPage === 1 && styles.pageBtnDisabled,
                    ]}
                  >
                    <LeftArrow />
                  </TouchableOpacity>

                  <View style={styles.pageInfo}>
                    <Text style={styles.pageText}>
                      Page {currentPage} of {totalPages}
                    </Text>
                    <Text style={styles.pageSubtext}>
                      {currentLeaves.length} of {leaves.length} records
                    </Text>
                  </View>

                  <TouchableOpacity
                    disabled={currentPage === totalPages}
                    onPress={() => setCurrentPage((p) => p + 1)}
                    style={[
                      styles.pageBtn,
                      currentPage === totalPages && styles.pageBtnDisabled,
                    ]}
                  >
                    <RightArrow />
                  </TouchableOpacity>
                </View>
              )}
            </>
          ) : (
            <View style={styles.emptyState}>
              <StatusIcon size={64} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>No Leave Records</Text>
              <Text style={styles.emptyText}>
                You haven't submitted any leave requests yet.
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

/* ===================== STYLES ===================== */

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  // Simple Page Heading
  pageHeading: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    gap: 12,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.2,
  },
  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 120, // Safe spacing for footer
  },
  // Loading State
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: "#64748b",
    fontWeight: "500",
  },
  // Card Styles
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  leaveTypeContainer: {
    flex: 1,
  },
  leaveTypeLabel: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  leaveTypeValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.2,
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    marginLeft: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  // Date Section
  dateSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 8,
  },
  dateContent: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 10,
    color: "#94a3b8",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.2,
  },
  dateArrow: {
    paddingHorizontal: 8,
  },
  dateArrowText: {
    fontSize: 18,
    color: "#cbd5e1",
    fontWeight: "600",
  },
  // Reason Section
  reasonSection: {
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  reasonLabel: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  reasonText: {
    fontSize: 14,
    color: "#475569",
    fontWeight: "500",
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  // Empty State
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0f172a",
    marginTop: 20,
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  emptyText: {
    fontSize: 15,
    color: "#64748b",
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 22,
  },
  // Pagination
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 8,
    paddingVertical: 16,
    paddingHorizontal: 8,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  pageBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  pageBtnDisabled: {
    opacity: 0.4,
    backgroundColor: "#f1f5f9",
  },
  pageInfo: {
    alignItems: "center",
    flex: 1,
  },
  pageText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    letterSpacing: 0.2,
  },
  pageSubtext: {
    fontSize: 12,
    color: "#94a3b8",
    fontWeight: "500",
    marginTop: 2,
  },
});
