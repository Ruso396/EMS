// src/screens/TrashedEmployeeList.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Svg, Path, Circle } from "react-native-svg";
import API from "../../utils/api";

type Employee = {
  id: number;
  emp_id: string;
  first_name: string;
  last_name: string;
  designation: string;
  email: string;
  mobile: string;
};

type RestoreModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  employeeName: string;
  loading: boolean;
};

// SVG Icons
const SearchIcon = ({ size = 20, color = "#6b7280" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="2" />
    <Path d="m20 20-4.35-4.35" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

const RestoreIcon = ({ size = 18, color = "#ffffff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 10v10a2 2 0 002 2h14a2 2 0 002-2V10M3 10l9-9 9 9M3 10h18"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ActiveIcon = ({ size = 18, color = "#ffffff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CloseIcon = ({ size = 24, color = "#ffffff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 6L6 18M6 6l12 12"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const RestoreWarningIcon = ({ size = 48, color = "#16a34a" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 12l2 2 4-4M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const RestoreConfirmationModal: React.FC<RestoreModalProps> = ({
  visible,
  onClose,
  onConfirm,
  employeeName,
  loading,
}) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalHeaderTitle}>Restore Employee</Text>
            <TouchableOpacity
              onPress={onClose}
              disabled={loading}
              style={styles.modalClose}
              activeOpacity={0.7}
            >
              <CloseIcon size={22} color="#ffffff" />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <View style={styles.modalBody}>
            <View style={styles.modalIconContainer}>
              <RestoreWarningIcon size={56} color="#16a34a" />
            </View>
            <Text style={styles.modalQuestion}>
              Are you sure you want to restore
            </Text>
            <Text style={styles.modalEmployeeName}>{employeeName}?</Text>
            <View style={styles.modalInfoBox}>
              <Text style={styles.modalInfoText}>
                This employee will be moved back to the active employee list and will regain access to the system.
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.modalFooter}>
            <TouchableOpacity
              onPress={onClose}
              disabled={loading}
              style={[styles.modalButton, styles.modalCancelButton]}
              activeOpacity={0.7}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              disabled={loading}
              style={[styles.modalButton, styles.modalRestoreButton]}
              activeOpacity={0.7}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.modalRestoreText}>Restore</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const TrashedEmployeeList: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);

  const recordsPerPage = 10;
  const navigation = useNavigation<any>();

  const fetchEmployees = async () => {
    try {
      setLoadingList(true);
      const res = await API.get("api/employee/getunavailable.php");
      const data: Employee[] = Array.isArray(res.data)
        ? res.data
        : res.data.employees || [];
      setEmployees(data);
    } catch {
      setEmployees([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleRestoreClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowRestoreModal(true);
  };

  const confirmRestore = async () => {
    if (!selectedEmployee) return;

    setRestoreLoading(true);
    try {
      const res = await API.post("api/employee/restore.php", {
        id: selectedEmployee.id,
      });
      if (res.data && res.data.status === true) {
        await fetchEmployees();
        setShowRestoreModal(false);
        setSelectedEmployee(null);
        navigation.navigate("ManageEmployee");
      } else {
        setShowRestoreModal(false);
        setSelectedEmployee(null);
      }
    } catch {
      setShowRestoreModal(false);
      setSelectedEmployee(null);
    } finally {
      setRestoreLoading(false);
    }
  };

  const cancelRestore = () => {
    if (!restoreLoading) {
      setShowRestoreModal(false);
      setSelectedEmployee(null);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const fullName = `${emp.first_name} ${emp.last_name}`.toLowerCase();
    const term = searchTerm.toLowerCase();
    return (
      emp.emp_id.toLowerCase().includes(term) ||
      fullName.includes(term) ||
      emp.email.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / recordsPerPage)
  );
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = filteredEmployees.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );

  const goToActive = () => {
    navigation.navigate("ManageEmployee");
  };

  const renderItem = ({ item }: { item: Employee }) => {
    return (
      <TouchableOpacity
        style={styles.employeeCard}
        activeOpacity={0.7}
      >
        <View style={styles.cardContent}>
          {/* Left Section - Employee Info */}
          <View style={styles.cardLeft}>
            <View style={styles.employeeHeader}>
              <Text style={styles.employeeName}>
                {item.first_name} {item.last_name}
              </Text>
              <View style={styles.empIdBadge}>
                <Text style={styles.empIdText}>{item.emp_id}</Text>
              </View>
            </View>
            
            <Text style={styles.designation}>{item.designation}</Text>
            
            <View style={styles.contactInfo}>
              <Text style={styles.email} numberOfLines={1}>{item.email}</Text>
              <Text style={styles.mobile}>{item.mobile}</Text>
            </View>
          </View>

          {/* Right Section - Action Button */}
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.restoreButton]}
              onPress={() => handleRestoreClick(item)}
              activeOpacity={0.7}
            >
              <RestoreIcon size={16} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Trashed Employees</Text>
        <Text style={styles.subtitle}>
          {filteredEmployees.length} {filteredEmployees.length === 1 ? "employee" : "employees"} in trash
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <View style={styles.searchIconWrapper}>
            <SearchIcon size={18} color="#6b7280" />
          </View>
          <TextInput
            placeholder="Search by name, ID, or email..."
            placeholderTextColor="#9ca3af"
            value={searchTerm}
            onChangeText={setSearchTerm}
            style={styles.searchInput}
          />
        </View>
        <TouchableOpacity
          style={styles.activeButton}
          onPress={goToActive}
          activeOpacity={0.7}
        >
          <ActiveIcon size={18} color="#ffffff" />
          <Text style={styles.activeButtonText}>Active</Text>
        </TouchableOpacity>
      </View>

      {/* Employee List */}
      {loadingList ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#101c3d" />
          <Text style={styles.loaderText}>Loading trashed employees...</Text>
        </View>
      ) : (
        <FlatList
          data={currentRecords}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyIcon}>🗑️</Text>
              <Text style={styles.emptyTitle}>No trashed employees</Text>
              <Text style={styles.emptyText}>
                {searchTerm
                  ? "Try adjusting your search terms"
                  : "No employees in trash at the moment"}
              </Text>
            </View>
          }
        />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            disabled={currentPage === 1}
            onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
            style={[
              styles.pageButton,
              currentPage === 1 && styles.pageButtonDisabled,
            ]}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.pageButtonText,
                currentPage === 1 && styles.pageButtonTextDisabled,
              ]}
            >
              Prev
            </Text>
          </TouchableOpacity>

          <View style={styles.pageInfoContainer}>
            <Text style={styles.pageInfo}>
              Page {currentPage} of {totalPages}
            </Text>
            <Text style={styles.pageInfoSub}>
              {currentRecords.length} of {filteredEmployees.length} shown
            </Text>
          </View>

          <TouchableOpacity
            disabled={currentPage === totalPages}
            onPress={() =>
              setCurrentPage((p) => Math.min(totalPages, p + 1))
            }
            style={[
              styles.pageButton,
              currentPage === totalPages && styles.pageButtonDisabled,
            ]}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.pageButtonText,
                currentPage === totalPages && styles.pageButtonTextDisabled,
              ]}
            >
              Next
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <RestoreConfirmationModal
        visible={showRestoreModal}
        onClose={cancelRestore}
        onConfirm={confirmRestore}
        employeeName={
          selectedEmployee
            ? `${selectedEmployee.first_name} ${selectedEmployee.last_name}`
            : ""
        }
        loading={restoreLoading}
      />
    </View>
  );
};

export default TrashedEmployeeList;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    paddingTop: 8,
  },
  header: {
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
  searchContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingHorizontal: 4,
  },
  searchIconWrapper: {
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 12,
    fontSize: 15,
    color: "#1f2937",
  },
  activeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#101c3d",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  activeButtonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  employeeCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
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
  cardContent: {
    flexDirection: "row",
    padding: 16,
    alignItems: "center",
  },
  cardLeft: {
    flex: 1,
    marginRight: 12,
  },
  employeeHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    gap: 8,
  },
  employeeName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0f172a",
    flex: 1,
  },
  empIdBadge: {
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  empIdText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
  },
  designation: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
    marginBottom: 8,
  },
  contactInfo: {
    gap: 4,
  },
  email: {
    fontSize: 13,
    color: "#64748b",
  },
  mobile: {
    fontSize: 13,
    color: "#64748b",
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  restoreButton: {
    backgroundColor: "#16a34a",
  },
  loaderBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748b",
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
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  pageButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  pageButtonDisabled: {
    backgroundColor: "#f1f5f9",
    borderColor: "#e2e8f0",
    opacity: 0.6,
  },
  pageButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  pageButtonTextDisabled: {
    color: "#9ca3af",
  },
  pageInfoContainer: {
    alignItems: "center",
  },
  pageInfo: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1f2937",
  },
  pageInfoSub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    width: "100%",
    maxWidth: 400,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    backgroundColor: "#16a34a",
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalHeaderTitle: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
  },
  modalClose: {
    padding: 4,
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: "center",
  },
  modalIconContainer: {
    marginBottom: 16,
  },
  modalQuestion: {
    fontSize: 15,
    color: "#374151",
    textAlign: "center",
    marginBottom: 8,
    lineHeight: 22,
  },
  modalEmployeeName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
    textAlign: "center",
  },
  modalInfoBox: {
    backgroundColor: "#eff6ff",
    borderLeftWidth: 4,
    borderLeftColor: "#3b82f6",
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    width: "100%",
  },
  modalInfoText: {
    fontSize: 13,
    color: "#1d4ed8",
    lineHeight: 18,
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#f9fafb",
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelButton: {
    backgroundColor: "#e5e7eb",
  },
  modalRestoreButton: {
    backgroundColor: "#16a34a",
  },
  modalCancelText: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "600",
  },
  modalRestoreText: {
    fontSize: 15,
    color: "#ffffff",
    fontWeight: "600",
  },
});

