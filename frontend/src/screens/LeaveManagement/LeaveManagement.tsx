// src/screens/LeaveManagement.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  Alert,
  SafeAreaView,
  Platform,
} from "react-native";
import API from "../../utils/api";

type LeaveRequest = {
  id: string;
  employee_id: string;
  name: string;
  leave_from: string;
  leave_to: string;
  leave_type: string;
  reason: string;
  status: string;
  [k: string]: any;
};

export default function LeaveManagement() {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const rowsPerPage = 10;

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const res = await API.get("api/leave/get.php");
      // assume API returns { status: "success", data: [...] }
      if (res?.data?.status === "success" && Array.isArray(res.data.data)) {
        setLeaveRequests(res.data.data);
      } else if (res?.data?.status === true && Array.isArray(res.data.data)) {
        // if backend uses boolean status
        setLeaveRequests(res.data.data);
      } else {
        // fallback: try direct array
        if (Array.isArray(res.data)) setLeaveRequests(res.data);
        else {
          setLeaveRequests([]);
          // optional: show server message
          // Alert.alert("Info", res?.data?.message ?? "No leave data");
        }
      }
    } catch (err) {
      console.error("Error fetching leaves:", err);
      Alert.alert("Error", "Failed to fetch leave requests. Check network.");
    } finally {
      setLoading(false);
    }
  };

  // Filtered results based on search
  const filteredLeaves = useMemo(() => {
    if (!searchTerm.trim()) return leaveRequests;
    const q = searchTerm.toLowerCase();
    return leaveRequests.filter((req) =>
      String(req.name ?? "").toLowerCase().includes(q) ||
      String(req.employee_id ?? "").toLowerCase().includes(q) ||
      String(req.leave_type ?? "").toLowerCase().includes(q)
    );
  }, [leaveRequests, searchTerm]);

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredLeaves.length / rowsPerPage));
  const indexOfFirstRow = (currentPage - 1) * rowsPerPage;
  const currentRows = filteredLeaves.slice(indexOfFirstRow, indexOfFirstRow + rowsPerPage);

  useEffect(() => {
    // ensure currentPage valid when filteredLeaves changes
    if (currentPage > totalPages) setCurrentPage(1);
  }, [filteredLeaves, totalPages]);

  const getStatusStyle = (status?: string) => {
    const s = String(status ?? "").toLowerCase();
    if (s === "approved" || s === "approve") {
      return styles.statusApproved;
    }
    if (s === "rejected") return styles.statusRejected;
    return styles.statusPending;
  };

  const renderRow = ({ item, index }: { item: LeaveRequest; index: number }) => {
    const serial = indexOfFirstRow + index + 1;
    return (
      <View style={styles.row}>
        <View style={[styles.cell, styles.col1]}>
          <Text style={styles.cellText}>{serial}</Text>
        </View>
        <View style={[styles.cell, styles.col2]}>
          <Text style={styles.cellText}>{item.employee_id ?? "-"}</Text>
        </View>
        <View style={[styles.cell, styles.col3]}>
          <Text style={styles.cellText}>{item.name ?? "-"}</Text>
        </View>
        <View style={[styles.cell, styles.col4]}>
          <Text style={styles.cellText}>{item.leave_from ?? "-"}</Text>
        </View>
        <View style={[styles.cell, styles.col4]}>
          <Text style={styles.cellText}>{item.leave_to ?? "-"}</Text>
        </View>
        <View style={[styles.cell, styles.col3]}>
          <Text style={styles.cellText}>{item.leave_type ?? "-"}</Text>
        </View>
        <View style={[styles.cell, styles.col5]}>
          <Text style={styles.cellTextSmall} numberOfLines={2}>{item.reason ?? "-"}</Text>
        </View>
        <View style={[styles.cell, styles.col6]}>
          <View style={[styles.statusPill, getStatusStyle(item.status)]}>
            <Text style={styles.statusText}>{item.status ?? "Pending"}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#0f1b3a" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Leave Management</Text>

      <View style={styles.searchWrap}>
        <TextInput
          placeholder="Search by ID, Name, or Leave Type..."
          placeholderTextColor="#9fb0dd"
          style={styles.searchInput}
          value={searchTerm}
          onChangeText={(t) => {
            setSearchTerm(t);
            setCurrentPage(1);
          }}
        />
      </View>

      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, styles.hcol1]}>#</Text>
        <Text style={[styles.headerCell, styles.hcol2]}>Employee ID</Text>
        <Text style={[styles.headerCell, styles.hcol3]}>Name</Text>
        <Text style={[styles.headerCell, styles.hcol4]}>From</Text>
        <Text style={[styles.headerCell, styles.hcol4]}>To</Text>
        <Text style={[styles.headerCell, styles.hcol3]}>Type</Text>
        <Text style={[styles.headerCell, styles.hcol5]}>Reason</Text>
        <Text style={[styles.headerCell, styles.hcol6]}>Status</Text>
      </View>

      <FlatList
        data={currentRows}
        keyExtractor={(item) => String(item.id ?? item.employee_id ?? Math.random())}
        renderItem={renderRow}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No leave requests found.</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 16 }}
      />

      {/* Pagination controls */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageBtn, currentPage === 1 && styles.pageBtnDisabled]}
            onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <Text style={styles.pageBtnText}>Prev</Text>
          </TouchableOpacity>

          <Text style={styles.pageInfo}>Page {currentPage} of {totalPages}</Text>

          <TouchableOpacity
            style={[styles.pageBtn, currentPage === totalPages && styles.pageBtnDisabled]}
            onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            <Text style={styles.pageBtnText}>Next</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

/* ---------- styles ---------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f7fb",
    padding: 14,
    paddingTop: Platform.OS === "android" ? 18 : 14,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#101c3d",
    textAlign: "center",
    marginBottom: 12,
  },
  searchWrap: {
    alignItems: "flex-end",
    marginBottom: 10,
  },
  searchInput: {
    width: "100%",
    maxWidth: 360,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#fff",
    color: "#0b2546",
  },

  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#101c3d",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    marginBottom: 6,
    alignItems: "center",
  },
  headerCell: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  hcol1: { width: 30 },
  hcol2: { width: 90, paddingLeft: 6 },
  hcol3: { flex: 1, paddingLeft: 6 },
  hcol4: { width: 80, textAlign: "center" },
  hcol5: { width: 120, paddingLeft: 6 },
  hcol6: { width: 90, textAlign: "center" },

  row: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 6,
    marginBottom: 6,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e6eef8",
  },
  cell: {
    paddingHorizontal: 6,
  },
  col1: { width: 30, justifyContent: "center" },
  col2: { width: 90, justifyContent: "center" },
  col3: { flex: 1, justifyContent: "center" },
  col4: { width: 80, justifyContent: "center", alignItems: "center" },
  col5: { width: 120 },
  col6: { width: 90, alignItems: "center", justifyContent: "center" },

  cellText: {
    color: "#0b2546",
    fontSize: 13,
  },
  cellTextSmall: {
    color: "#334155",
    fontSize: 12,
  },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  statusApproved: {
    backgroundColor: "#ecfdf5",
    borderColor: "#bbf7d0",
  },
  statusRejected: {
    backgroundColor: "#fff1f2",
    borderColor: "#fca5a5",
  },
  statusPending: {
    backgroundColor: "#fff7ed",
    borderColor: "#fde68a",
  },

  empty: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    color: "#6b7280",
  },

  pagination: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  pageBtn: {
    backgroundColor: "#101c3d",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  pageBtnDisabled: {
    opacity: 0.45,
  },
  pageBtnText: {
    color: "#fff",
    fontWeight: "700",
  },
  pageInfo: {
    marginHorizontal: 12,
    color: "#0b2546",
    fontWeight: "600",
  },
});
