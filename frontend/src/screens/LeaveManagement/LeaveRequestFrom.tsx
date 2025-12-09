import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import API from "../../utils/api";
import { useFocusEffect } from "@react-navigation/native";

type LeaveStatus = "Pending" | "Approved" | "Rejected";

type LeaveRequest = {
  id: number;
  employee_id: string;
  name: string;
  leave_type: string;
  leave_from: string;
  leave_to: string;
  reason: string;
  status: LeaveStatus;
  email?: string;
  // Optional: if backend returns posting_date or created_at
  posting_date?: string;
  created_at?: string;
};

type TabType = "Pending" | "Approved" | "Rejected";

const LeaveRequestDetails: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>("Pending");
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  // Fetch leave requests from API
  const fetchLeaveRequests = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const response = await API.get("api/leave/get.php");
      const result = response.data;

      if (result?.status === "success" && Array.isArray(result.data)) {
        setLeaveRequests(result.data);
      } else if (Array.isArray(result)) {
        // Fallback: if response is directly an array
        setLeaveRequests(result);
      } else {
        setLeaveRequests([]);
      }
    } catch (error: any) {
      console.error("Error fetching leave requests:", error);
      Alert.alert(
        "Error",
        "Failed to load leave requests. Please try again."
      );
      setLeaveRequests([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Load data on mount and when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchLeaveRequests();
    }, [fetchLeaveRequests])
  );

  // Handle pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchLeaveRequests(false);
  }, [fetchLeaveRequests]);

  // Handle approve/reject action
  const handleAction = async (id: number, status: "Approved" | "Rejected") => {
    // Prevent duplicate submissions
    if (processingId === id) {
      return;
    }

    Alert.alert(
      `Confirm ${status}`,
      `Are you sure you want to ${status.toLowerCase()} this leave request?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Confirm",
          onPress: async () => {
            setProcessingId(id);
            try {
              // Call the approve/reject API (returns HTML response)
              const response = await API.get(
                `api/leave/approve_reject.php?id=${id}&status=${status}`,
                {
                  // Accept HTML response
                  headers: { Accept: "text/html,application/json" },
                }
              );

              // The API returns HTML, check for success indicators
              const responseText =
                typeof response.data === "string"
                  ? response.data
                  : JSON.stringify(response.data);

              // Check if response indicates success
              const isSuccess =
                response.status === 200 &&
                (responseText.includes("Leave has been") ||
                  responseText.includes(status) ||
                  responseText.includes("notified"));

              if (isSuccess) {
                // Success - refresh the list
                await fetchLeaveRequests(false);
                Alert.alert(
                  "Success",
                  `Leave request has been ${status.toLowerCase()}! Employee has been notified via email.`
                );
              } else if (responseText.includes("already")) {
                // Already processed
                await fetchLeaveRequests(false);
                Alert.alert("Info", "This leave request has already been processed.");
              } else {
                throw new Error("Unexpected response from server");
              }
            } catch (error: any) {
              console.error("Error processing action:", error);
              Alert.alert(
                "Error",
                `Failed to ${status.toLowerCase()} leave request. Please check your connection and try again.`
              );
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  // Filter requests by active tab
  const filteredRequests = leaveRequests.filter((req) => {
    const reqStatus = req.status as LeaveStatus;
    return reqStatus === activeTab;
  });

  // Get status badge styles
  const getStatusStyles = (status: LeaveStatus) => {
    switch (status) {
      case "Approved":
        return { backgroundColor: "#22c55e" }; // green
      case "Rejected":
        return { backgroundColor: "#ef4444" }; // red
      default:
        return { backgroundColor: "#f59e0b" }; // amber/orange
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  // Get posting/applied date
  const getPostingDate = (req: LeaveRequest) => {
    if (req.posting_date) return formatDate(req.posting_date);
    if (req.created_at) return formatDate(req.created_at);
    return "N/A";
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.heading}>Leave Requests</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "Pending" && styles.tabActive]}
          onPress={() => setActiveTab("Pending")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "Pending" && styles.tabTextActive,
            ]}
          >
            Pending
          </Text>
          {leaveRequests.filter((r) => r.status === "Pending").length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {leaveRequests.filter((r) => r.status === "Pending").length}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "Approved" && styles.tabActive]}
          onPress={() => setActiveTab("Approved")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "Approved" && styles.tabTextActive,
            ]}
          >
            Approved
          </Text>
          {leaveRequests.filter((r) => r.status === "Approved").length > 0 && (
            <View style={[styles.badge, styles.badgeSuccess]}>
              <Text style={styles.badgeText}>
                {leaveRequests.filter((r) => r.status === "Approved").length}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "Rejected" && styles.tabActive]}
          onPress={() => setActiveTab("Rejected")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "Rejected" && styles.tabTextActive,
            ]}
          >
            Rejected
          </Text>
          {leaveRequests.filter((r) => r.status === "Rejected").length > 0 && (
            <View style={[styles.badge, styles.badgeDanger]}>
              <Text style={styles.badgeText}>
                {leaveRequests.filter((r) => r.status === "Rejected").length}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Loading leave requests...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {filteredRequests.length === 0 ? (
            <View style={styles.centered}>
              <Text style={styles.emptyText}>
                No {activeTab.toLowerCase()} leave requests found.
              </Text>
            </View>
          ) : (
            filteredRequests.map((req) => (
              <View key={req.id} style={styles.card}>
                {/* Employee Info */}
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.employeeName}>{req.name}</Text>
                    <Text style={styles.employeeId}>
                      ID: {req.employee_id}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      getStatusStyles(req.status as LeaveStatus),
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {req.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Leave Details */}
                <View style={styles.detailsContainer}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Leave Type:</Text>
                    <Text style={styles.detailValue}>{req.leave_type}</Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>From:</Text>
                    <Text style={styles.detailValue}>
                      {formatDate(req.leave_from)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>To:</Text>
                    <Text style={styles.detailValue}>
                      {formatDate(req.leave_to)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Applied Date:</Text>
                    <Text style={styles.detailValue}>
                      {getPostingDate(req)}
                    </Text>
                  </View>

                  <View style={styles.reasonContainer}>
                    <Text style={styles.detailLabel}>Reason:</Text>
                    <Text style={styles.reasonText}>{req.reason}</Text>
                  </View>
                </View>

                {/* Action Buttons (Only for Pending) */}
                {req.status === "Pending" && (
                  <View style={styles.actionContainer}>
                    <TouchableOpacity
                      onPress={() => handleAction(req.id, "Approved")}
                      style={[
                        styles.actionButton,
                        styles.buttonApprove,
                        processingId === req.id && styles.buttonDisabled,
                      ]}
                      disabled={processingId === req.id}
                    >
                      {processingId === req.id ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                      ) : (
                        <Text style={styles.buttonText}>✓ Approve</Text>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleAction(req.id, "Rejected")}
                      style={[
                        styles.actionButton,
                        styles.buttonReject,
                        processingId === req.id && styles.buttonDisabled,
                      ]}
                      disabled={processingId === req.id}
                    >
                      {processingId === req.id ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                      ) : (
                        <Text style={styles.buttonText}>✕ Reject</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                {/* Status Info (For Approved/Rejected) */}
                {req.status !== "Pending" && (
                  <View style={styles.statusInfoContainer}>
                    <Text style={styles.statusInfoText}>
                      Leave request has been{" "}
                      <Text style={styles.statusInfoBold}>
                        {req.status.toLowerCase()}
                      </Text>
                      .
                    </Text>
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
};

export default LeaveRequestDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  header: {
    backgroundColor: "#ffffff",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: "#111827",
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    backgroundColor: "#f9fafb",
  },
  tabActive: {
    backgroundColor: "#04052F",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
  },
  tabTextActive: {
    color: "#ffffff",
  },
  badge: {
    backgroundColor: "#ef4444",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
    minWidth: 20,
    alignItems: "center",
  },
  badgeSuccess: {
    backgroundColor: "#22c55e",
  },
  badgeDanger: {
    backgroundColor: "#ef4444",
  },
  badgeText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "700",
  },
  scrollContent: {
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6b7280",
  },
  emptyText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  employeeName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  employeeId: {
    fontSize: 13,
    color: "#6b7280",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  detailsContainer: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4b5563",
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: "#111827",
    flex: 1,
    textAlign: "right",
    fontWeight: "500",
  },
  reasonContainer: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
  },
  reasonText: {
    fontSize: 14,
    color: "#374151",
    marginTop: 6,
    lineHeight: 20,
  },
  actionContainer: {
    flexDirection: "row",
    marginTop: 12,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonApprove: {
    backgroundColor: "#22c55e",
  },
  buttonReject: {
    backgroundColor: "#ef4444",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  statusInfoContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: "#f9fafb",
    borderRadius: 8,
  },
  statusInfoText: {
    fontSize: 14,
    color: "#4b5563",
    textAlign: "center",
  },
  statusInfoBold: {
    fontWeight: "700",
    color: "#111827",
  },
});
