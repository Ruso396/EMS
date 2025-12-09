import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../utils/api";
import { Svg, Path } from "react-native-svg";

// Header Calendar Icon
const HeaderCalendarIcon = ({ size = 40, color = "#2563eb" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

// Calendar Icon for Date Fields
const CalendarIcon = ({ size = 20, color = "#64748b" }) => (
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

// Leave Type Icon
const LeaveTypeIcon = ({ size = 18, color = "#64748b" }) => (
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

// Reason Icon
const ReasonIcon = ({ size = 18, color = "#64748b" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

// Submit Button Icon
const SubmitIcon = ({ size = 20, color = "#ffffff" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M5 13l4 4L19 7"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

// Check Icon for Modal
const CheckIcon = ({ size = 16, color = "#2563eb" }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M5 13l4 4L19 7"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export default function EmployeeLeaveManagement() {
  const [form, setForm] = useState({
    employeeId: "",
    employeeName: "",
    employeeEmail: "",
    type: "Casual",
    from: "",
    to: "",
    reason: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  /* ---------------- LOAD EMPLOYEE DETAILS ---------------- */
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem("user");
      const user = raw ? JSON.parse(raw) : null;

      if (!user?.emp_id) return;

      try {
        const res = await API.get(`api/employee/get_one.php?emp_id=${user.emp_id}`);
        const data = res.data;

        if (data?.emp_id) {
          setForm((prev) => ({
            ...prev,
            employeeId: data.emp_id,
            employeeName: `${data.first_name} ${data.last_name}`,
            employeeEmail: data.email,
          }));

          // Preserve role and other auth fields when updating user data
          const updatedUser = {
            ...data,
            role: user.role || data.role, // Preserve existing role
            // Preserve any other auth-related fields that might be missing from API response
            ...(user.password && { password: user.password }), // Preserve password if exists
          };

          await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
        }
      } catch (err) {
        console.warn("Employee fetch error:", err);
      }
    })();
  }, []);

  /* ---------------- HANDLE INPUT ---------------- */
  const updateForm = (key: string, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  /* ---------------- SUBMIT FORM ---------------- */
  const submitLeave = async () => {
    if (!form.from || !form.to || !form.reason.trim()) {
      Alert.alert("Warning", "Please fill all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await API.post("api/leave/submit_leave.php", form);
      if (res.data.status === "success") {
        Alert.alert("Success", "Leave submitted successfully!");
        setForm((prev) => ({
          ...prev,
          type: "Casual",
          from: "",
          to: "",
          reason: "",
        }));
      } else {
        Alert.alert("Error", res.data.message || "Submission failed.");
      }
    } catch (err) {
      Alert.alert("Error", "Something went wrong.");
      console.log(err);
    }

    setIsSubmitting(false);
  };

  return (
    <ScrollView 
      style={styles.root} 
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={true}
      bounces={true}
    >
      {/* Simple Page Heading */}
      <View style={styles.pageHeading}>
        <HeaderCalendarIcon size={24} color="#04052F" />
        <Text style={styles.pageTitle}>Apply Leave</Text>
      </View>

      {/* Form Card Container */}
      <View style={styles.formCard}>
        {/* Employee Info Section */}
        <View style={styles.employeeInfoSection}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Employee ID</Text>
            <Text style={styles.infoValue}>{form.employeeId || "—"}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{form.employeeName || "—"}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{form.employeeEmail || "—"}</Text>
          </View>
        </View>

        {/* Leave Type Selector */}
        <View style={styles.section}>
          <View style={styles.labelRow}>
            <LeaveTypeIcon size={18} color="#475569" />
            <Text style={styles.sectionLabel}>Leave Type</Text>
          </View>
          <View style={styles.leaveTypeContainer}>
            {["Casual", "Sick", "Earned"].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.leaveTypePill,
                  form.type === type && styles.leaveTypePillActive,
                ]}
                onPress={() => updateForm("type", type)}
              >
                <Text
                  style={[
                    styles.leaveTypeText,
                    form.type === type && styles.leaveTypeTextActive,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <View style={styles.labelRow}>
            <CalendarIcon size={18} color="#475569" />
            <Text style={styles.sectionLabel}>Date Range</Text>
          </View>
          <View style={styles.dateRow}>
            <TouchableOpacity style={styles.dateCard}>
              <CalendarIcon size={22} color={form.from ? "#04052F" : "#94a3b8"} />
              <View style={styles.dateCardContent}>
                <Text style={styles.dateLabel}>From Date</Text>
                <TextInput
                  style={styles.dateInput}
                  value={form.from}
                  onChangeText={(v) => updateForm("from", v)}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.dateCard}>
              <CalendarIcon size={22} color={form.to ? "#04052F" : "#94a3b8"} />
              <View style={styles.dateCardContent}>
                <Text style={styles.dateLabel}>To Date</Text>
                <TextInput
                  style={styles.dateInput}
                  value={form.to}
                  onChangeText={(v) => updateForm("to", v)}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Reason Input */}
        <View style={styles.section}>
          <View style={styles.labelRow}>
            <ReasonIcon size={18} color="#475569" />
            <Text style={styles.sectionLabel}>Reason</Text>
          </View>
          <View style={styles.reasonContainer}>
            <TextInput
              style={styles.reasonInput}
              multiline
              numberOfLines={5}
              value={form.reason}
              onChangeText={(v) => updateForm("reason", v)}
              placeholder="Please provide a reason for your leave request..."
              placeholderTextColor="#94a3b8"
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitting && styles.submitButtonDisabled,
          ]}
          disabled={isSubmitting}
          onPress={submitLeave}
        >
          <SubmitIcon size={20} color="#ffffff" />
          <Text style={styles.submitButtonText}>
            {isSubmitting ? "Submitting..." : "Apply Leave"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Leave Type Modal (Enhanced) */}
      <Modal transparent visible={modalVisible} animationType="fade">
        <View style={styles.modalBG}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <LeaveTypeIcon size={24} color="#04052F" />
              <Text style={styles.modalTitle}>Select Leave Type</Text>
            </View>

            {["Casual", "Sick", "Earned"].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.modalItem,
                  form.type === type && styles.modalItemActive,
                ]}
                onPress={() => {
                  updateForm("type", type);
                  setModalVisible(false);
                }}
              >
                <Text
                  style={[
                    styles.modalItemText,
                    form.type === type && styles.modalItemTextActive,
                  ]}
                >
                  {type}
                </Text>
                {form.type === type && (
                  <View style={styles.modalItemCheck}>
                    <CheckIcon size={16} color="#04052F" />
                  </View>
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  scrollContent: {
    paddingBottom: 120, // Safe spacing to prevent footer overlap (footer ~70px + safe area ~40px + extra margin)
    flexGrow: 1,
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
  // Form Card
  formCard: {
    backgroundColor: "#ffffff",
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  // Employee Info Section
  employeeInfoSection: {
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
  infoDivider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 4,
  },
  // Section Styles
  section: {
    marginBottom: 24,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
    marginLeft: 8,
    letterSpacing: 0.2,
  },
  // Leave Type Selector
  leaveTypeContainer: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  leaveTypePill: {
    flex: 1,
    minWidth: "30%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    alignItems: "center",
  },
  leaveTypePillActive: {
    backgroundColor: "#eff6ff",
    borderColor: "#04052F",
  },
  leaveTypeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
  },
  leaveTypeTextActive: {
    color: "#04052F",
    fontWeight: "700",
  },
  // Date Selection
  dateRow: {
    flexDirection: "row",
    gap: 12,
  },
  dateCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    padding: 14,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    gap: 12,
  },
  dateCardContent: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dateInput: {
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "600",
    padding: 0,
    margin: 0,
  },
  // Reason Input
  reasonContainer: {
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },
  reasonInput: {
    minHeight: 120,
    padding: 16,
    fontSize: 15,
    color: "#0f172a",
    fontWeight: "500",
    lineHeight: 22,
  },
  // Submit Button
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#04052F",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    marginTop: 8,
    gap: 10,
    shadowColor: "#070837ff",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  // Modal Styles
  modalBG: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    justifyContent: "center",
    padding: 20,
  },
  modalBox: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    gap: 12,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: 0.2,
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderColor: "#f1f5f9",
  },
  modalItemActive: {
    backgroundColor: "#eff6ff",
    marginHorizontal: -4,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderBottomWidth: 0,
  },
  modalItemText: {
    fontSize: 17,
    color: "#0f172a",
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  modalItemTextActive: {
    color: "#2563eb",
    fontWeight: "700",
  },
  modalItemCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtn: {
    marginTop: 20,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  closeText: {
    fontWeight: "700",
    color: "#475569",
    fontSize: 15,
    letterSpacing: 0.3,
  },
});
