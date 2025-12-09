// src/screens/EmployeeList.tsx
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
  ScrollView,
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

type DeleteModalProps = {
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

const ViewIcon = ({ size = 18, color = "#ffffff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" />
  </Svg>
);

const DeleteIcon = ({ size = 18, color = "#ffffff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M10 11v6M14 11v6" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

const TrashIcon = ({ size = 18, color = "#ffffff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z"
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

const WarningIcon = ({ size = 48, color = "#dc2626" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 9v4M12 17h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ChevronLeftIcon = ({ size = 20, color = "#111827" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 18l-6-6 6-6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ChevronRightIcon = ({ size = 20, color = "#111827" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18l6-6-6-6"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const DeleteConfirmationModal: React.FC<DeleteModalProps> = ({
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
            <Text style={styles.modalHeaderTitle}>Delete Employee</Text>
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
              <WarningIcon size={56} color="#dc2626" />
            </View>
            <Text style={styles.modalQuestion}>
              Are you sure you want to delete
            </Text>
            <Text style={styles.modalEmployeeName}>{employeeName}?</Text>
            <View style={styles.modalWarningBox}>
              <Text style={styles.modalWarningText}>
                This action cannot be undone. The employee will be moved to trash.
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
              style={[styles.modalButton, styles.modalDeleteButton]}
              activeOpacity={0.7}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.modalDeleteText}>Delete</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const EmployeeList: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);

  const recordsPerPage = 10;
  const navigation = useNavigation<any>();

  const fetchEmployees = async () => {
    try {
      setLoadingList(true);
      const res = await API.get("api/employee/getavailable.php");
      const data: Employee[] = Array.isArray(res.data)
        ? res.data
        : res.data.employees || [];
      setEmployees(data);
    } catch (err) {
      setEmployees([]);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleDeleteClick = (employee: Employee) => {
    setSelectedEmployee(employee);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedEmployee) return;

    setDeleteLoading(true);
    try {
      const res = await API.post("api/employee/delete.php", {
        id: selectedEmployee.id,
      });
      if (res.data && res.data.status === true) {
        // refresh list
        await fetchEmployees();
        setShowDeleteModal(false);
        setSelectedEmployee(null);
        navigation.navigate("TrashedEmployee");
      } else {
        setShowDeleteModal(false);
        setSelectedEmployee(null);
      }
    } catch (err) {
      setShowDeleteModal(false);
      setSelectedEmployee(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const cancelDelete = () => {
    if (!deleteLoading) {
      setShowDeleteModal(false);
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

  const goToProfile = (empId: string) => {
    navigation.navigate("AdminEmployeeProfile", { emp_id: empId });
  };

  const goToTrashed = () => {
    navigation.navigate("TrashedEmployee");
  };

  const renderItem = ({ item }: { item: Employee }) => {
    return (
      <TouchableOpacity
        style={styles.employeeCard}
        activeOpacity={0.7}
        onPress={() => goToProfile(item.emp_id)}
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

          {/* Right Section - Action Buttons */}
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.viewButton]}
              onPress={(e) => {
                e.stopPropagation();
                goToProfile(item.emp_id);
              }}
              activeOpacity={0.7}
            >
              <ViewIcon size={16} color="#ffffff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={(e) => {
                e.stopPropagation();
                handleDeleteClick(item);
              }}
              activeOpacity={0.7}
            >
              <DeleteIcon size={16} color="#ffffff" />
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
        <Text style={styles.title}>Employee List</Text>
        <Text style={styles.subtitle}>
          {filteredEmployees.length} {filteredEmployees.length === 1 ? "employee" : "employees"}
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
          style={styles.trashButton}
          onPress={goToTrashed}
          activeOpacity={0.7}
        >
          <TrashIcon size={18} color="#ffffff" />
          <Text style={styles.trashButtonText}>Trash</Text>
        </TouchableOpacity>
      </View>

      {/* Employee List */}
      {loadingList ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#101c3d" />
          <Text style={styles.loaderText}>Loading employees...</Text>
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
              <Text style={styles.emptyIcon}>👥</Text>
              <Text style={styles.emptyTitle}>No employees found</Text>
              <Text style={styles.emptyText}>
                {searchTerm
                  ? "Try adjusting your search terms"
                  : "No employees available at the moment"}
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
            <ChevronLeftIcon
              size={18}
              color={currentPage === 1 ? "#9ca3af" : "#111827"}
            />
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
            <ChevronRightIcon
              size={18}
              color={currentPage === totalPages ? "#9ca3af" : "#111827"}
            />
          </TouchableOpacity>
        </View>
      )}

      <DeleteConfirmationModal
        visible={showDeleteModal}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        employeeName={
          selectedEmployee
            ? `${selectedEmployee.first_name} ${selectedEmployee.last_name}`
            : ""
        }
        loading={deleteLoading}
      />
    </View>
  );
};

export default EmployeeList;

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
  trashButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#101c3d",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  trashButtonText: {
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
  viewButton: {
    backgroundColor: "#04052F",
  },
  deleteButton: {
    backgroundColor: "#dc2626",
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
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 6,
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
    backgroundColor: "#dc2626",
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
  modalWarningBox: {
    backgroundColor: "#fef3c7",
    borderLeftWidth: 4,
    borderLeftColor: "#facc15",
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    width: "100%",
  },
  modalWarningText: {
    fontSize: 13,
    color: "#92400e",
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
  modalDeleteButton: {
    backgroundColor: "#dc2626",
  },
  modalCancelText: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "600",
  },
  modalDeleteText: {
    fontSize: 15,
    color: "#ffffff",
    fontWeight: "600",
  },
});

