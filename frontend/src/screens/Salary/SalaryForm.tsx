// src/screens/SalaryStatusForm.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Svg, Path, Circle } from "react-native-svg";
import API from "../../utils/api";

type Employee = {
  emp_id: string;
  first_name?: string;
  last_name?: string;
  designation?: string;
  doj?: string;
};

type FormState = {
  employeeId: string;
  name: string;
  designation: string;
  doj: string;
  basicSalary: string;
  professionalTax: string;
  incomeTax: string;
  lop: string;
  salaryMonth: string; // "YYYY-MM"
};

// SVG Icons
const UserIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 20v-1c0-2.761 3.582-5 8-5s8 2.239 8 5v1H4z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const IdCardIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const BriefcaseIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      stroke={color}
      strokeWidth="1.5"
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

const MoneyIcon = ({ size = 20, color = "#64748b" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const TrendingUpIcon = ({ size = 20, color = "#2563eb" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M23 6l-9.5 9.5-5-5L1 18"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M17 6h6v6"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const TrendingDownIcon = ({ size = 20, color = "#dc2626" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M23 18l-9.5-9.5-5 5L1 6"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M17 18h6v-6"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const SalaryStatusForm: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [form, setForm] = useState<FormState>({
    employeeId: "",
    name: "",
    designation: "",
    doj: "",
    basicSalary: "",
    professionalTax: "0",
    incomeTax: "0",
    lop: "0",
    salaryMonth: "",
  });
  const [loadingEmployees, setLoadingEmployees] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const navigation = useNavigation<any>();

  useEffect(() => {
    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7); // YYYY-MM
    setForm((prev) => ({ ...prev, salaryMonth: currentMonth }));

    const fetchEmployees = async () => {
      try {
        setLoadingEmployees(true);
        const response = await API.get("api/employee/get_all.php");
        // adjust if your API wraps data (e.g. { employees: [...] })
        const list: Employee[] = Array.isArray(response.data)
          ? response.data
          : response.data.employees || [];
        setEmployees(list);
      } catch (error) {
        Alert.alert("Error", "Error fetching employee data.");
      } finally {
        setLoadingEmployees(false);
      }
    };

    fetchEmployees();
  }, []);

  const handleEmployeeSelect = (empId: string) => {
    const selectedEmp = employees.find((emp) => emp.emp_id === empId);

    setForm((prevForm) => ({
      ...prevForm,
      employeeId: selectedEmp?.emp_id || "",
      name: `${selectedEmp?.first_name || ""} ${selectedEmp?.last_name || ""}`.trim(),
      designation: selectedEmp?.designation || "",
      doj: selectedEmp?.doj || "",
    }));
  };

  const handleChange = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (
      !form.employeeId ||
      !form.name.trim() ||
      !form.designation.trim() ||
      !form.doj ||
      !form.salaryMonth ||
      !form.basicSalary
    ) {
      Alert.alert("Validation", "Please fill all the required fields before submitting.");
      return;
    }

    const payload = {
      employeeId: form.employeeId,
      name: form.name,
      designation: form.designation,
      doj: form.doj,
      basicSalary: form.basicSalary,
      professionalTax: form.professionalTax || "0",
      incomeTax: form.incomeTax || "0",
      lop: form.lop || "0",
      salaryMonth: form.salaryMonth,
    };

    try {
      setSubmitting(true);
      const response = await API.post("api/payslip/create.php", payload, {
        headers: { "Content-Type": "application/json" },
      });

      if (response.data.status === "success") {
        Alert.alert("Success", "Payslip added successfully!", [
          {
            text: "OK",
            onPress: () => navigation.navigate("ManageSalary"),
          },
        ]);
      } else {
        Alert.alert("Failed", response.data.message || "Failed to add payslip.");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong while submitting the payslip.");
    } finally {
      setSubmitting(false);
    }
  };

  const basic = parseFloat(form.basicSalary) || 0;
  const totalEarnings = basic;
  const totalDeductions =
    (parseFloat(form.professionalTax) || 0) +
    (parseFloat(form.incomeTax) || 0) +
    (parseFloat(form.lop) || 0);
  const netPay = totalEarnings - totalDeductions;

  const renderInputField = (
    key: keyof FormState,
    label: string,
    icon: React.ReactNode,
    placeholder?: string,
    editable: boolean = true,
    keyboardType: "default" | "numeric" = "default"
  ) => {
    return (
      <View style={styles.fieldContainer} key={key}>
        <Text style={styles.label}>
          {label}
          {key === "employeeId" || key === "basicSalary" ? (
            <Text style={styles.required}> *</Text>
          ) : null}
        </Text>
        <View style={[styles.inputWrapper, !editable && styles.inputWrapperDisabled]}>
          <View style={styles.iconContainer}>{icon}</View>
          <TextInput
            style={styles.input}
            value={form[key]}
            onChangeText={(t) => handleChange(key, t)}
            placeholder={placeholder || `Enter ${label.toLowerCase()}`}
            placeholderTextColor="#9ca3af"
            editable={editable}
            keyboardType={keyboardType}
            onFocus={key === "employeeId" ? () => {} : undefined}
            onBlur={key === "employeeId" ? () => handleEmployeeSelect(form.employeeId) : undefined}
          />
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Add Salary Slip</Text>
          <Text style={styles.subtitle}>Fill in the details to create a payslip</Text>
        </View>

        {loadingEmployees ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color="#0f172a" />
            <Text style={styles.loaderText}>Loading employees...</Text>
          </View>
        ) : (
          <View style={styles.formBody}>
            {/* Employee Information Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Employee Information</Text>

              {renderInputField(
                "employeeId",
                "Employee ID",
                <IdCardIcon />,
                "Type Employee ID to auto-fill",
                true,
                "default"
              )}

              <View style={styles.fieldContainer}>
                <Text style={styles.label}>Employee Name</Text>
                <View style={[styles.inputWrapper, styles.inputWrapperDisabled]}>
                  <View style={styles.iconContainer}>
                    <UserIcon />
                  </View>
                  <TextInput
                    style={styles.input}
                    value={form.name}
                    onChangeText={(t) => handleChange("name", t)}
                    placeholder="Auto-filled"
                    placeholderTextColor="#9ca3af"
                    editable={false}
                  />
                </View>
              </View>

              <View style={styles.fieldContainer}>
                <Text style={styles.label}>Designation</Text>
                <View style={[styles.inputWrapper, styles.inputWrapperDisabled]}>
                  <View style={styles.iconContainer}>
                    <BriefcaseIcon />
                  </View>
                  <TextInput
                    style={styles.input}
                    value={form.designation}
                    onChangeText={(t) => handleChange("designation", t)}
                    placeholder="Auto-filled"
                    placeholderTextColor="#9ca3af"
                    editable={false}
                  />
                </View>
              </View>

              {renderInputField(
                "doj",
                "Date of Joining",
                <CalendarIcon />,
                "YYYY-MM-DD",
                true,
                "default"
              )}

              {renderInputField(
                "salaryMonth",
                "Salary Month",
                <CalendarIcon />,
                "YYYY-MM",
                true,
                "default"
              )}
            </View>

            {/* Earnings Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIconContainer, styles.earningsHeaderIcon]}>
                  <TrendingUpIcon size={22} color="#2563eb" />
                </View>
                <Text style={styles.sectionTitle}>Earnings</Text>
              </View>

              {renderInputField(
                "basicSalary",
                "Basic Salary",
                <MoneyIcon />,
                "Enter basic salary amount",
                true,
                "numeric"
              )}
            </View>

            {/* Deductions Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIconContainer, styles.deductionsHeaderIcon]}>
                  <TrendingDownIcon size={22} color="#dc2626" />
                </View>
                <Text style={styles.sectionTitle}>Deductions</Text>
              </View>

              <View style={styles.deductionsRow}>
                <View style={styles.deductionField}>
                  <Text style={styles.label}>Professional Tax</Text>
                  <View style={styles.inputWrapper}>
                    <View style={styles.iconContainer}>
                      <MoneyIcon />
                    </View>
                    <TextInput
                      style={styles.input}
                      value={form.professionalTax}
                      onChangeText={(t) => handleChange("professionalTax", t)}
                      placeholder="0"
                      placeholderTextColor="#9ca3af"
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <View style={styles.deductionField}>
                  <Text style={styles.label}>Income Tax</Text>
                  <View style={styles.inputWrapper}>
                    <View style={styles.iconContainer}>
                      <MoneyIcon />
                    </View>
                    <TextInput
                      style={styles.input}
                      value={form.incomeTax}
                      onChangeText={(t) => handleChange("incomeTax", t)}
                      placeholder="0"
                      placeholderTextColor="#9ca3af"
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <View style={styles.deductionField}>
                  <Text style={styles.label}>Loss of Pay</Text>
                  <View style={styles.inputWrapper}>
                    <View style={styles.iconContainer}>
                      <MoneyIcon />
                    </View>
                    <TextInput
                      style={styles.input}
                      value={form.lop}
                      onChangeText={(t) => handleChange("lop", t)}
                      placeholder="0"
                      placeholderTextColor="#9ca3af"
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              </View>

              <View style={styles.totalDeductionsBox}>
                <Text style={styles.totalDeductionsLabel}>Total Deductions</Text>
                <Text style={styles.totalDeductionsAmount}>₹{totalDeductions.toFixed(2)}</Text>
              </View>
            </View>

            {/* Net Pay Summary */}
            <View style={styles.netPayCard}>
              <View style={styles.netPayHeader}>
                <MoneyIcon size={24} color="#16a34a" />
                <Text style={styles.netPayLabel}>Net Pay</Text>
              </View>
              <Text style={styles.netPayAmount}>₹{netPay.toFixed(2)}</Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={submitting}
              style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
              activeOpacity={0.8}
            >
              {submitting ? (
                <View style={styles.submitButtonContent}>
                  <ActivityIndicator size="small" color="#ffffff" />
                  <Text style={styles.submitText}>Submitting...</Text>
                </View>
              ) : (
                <Text style={styles.submitText}>Submit Payslip</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default SalaryStatusForm;

const styles = StyleSheet.create({
  screen: {
    paddingTop: 8,
    paddingBottom: 120,
    paddingHorizontal: 20,
    backgroundColor: "#f3f4f6",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 20,
  },
  header: {
    marginBottom: 28,
    alignItems: "center",
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#f1f5f9",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  loaderBox: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  formBody: {
    gap: 0,
  },
  section: {
    marginBottom: 28,
    marginTop: 0,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  earningsHeaderIcon: {
    backgroundColor: "#dbeafe",
  },
  deductionsHeaderIcon: {
    backgroundColor: "#fee2e2",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    paddingBottom: 8,
    marginBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: "#e2e8f0",
  },
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
  },
  required: {
    color: "#dc2626",
    fontWeight: "700",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  inputWrapperDisabled: {
    backgroundColor: "#f1f5f9",
    borderColor: "#e2e8f0",
    opacity: 0.8,
  },
  iconContainer: {
    paddingLeft: 16,
    paddingRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingRight: 16,
    fontSize: 15,
    color: "#1e293b",
    fontWeight: "500",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  deductionsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 0,
  },
  deductionField: {
    flex: 1,
    marginBottom: 16,
  },
  totalDeductionsBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 16,
    borderTopWidth: 1.5,
    borderTopColor: "#e2e8f0",
  },
  totalDeductionsLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#475569",
  },
  totalDeductionsAmount: {
    fontSize: 17,
    fontWeight: "700",
    color: "#dc2626",
  },
  netPayCard: {
    backgroundColor: "#f0fdf4",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 24,
    borderWidth: 2,
    borderColor: "#86efac",
    shadowColor: "#16a34a",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  netPayHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  netPayLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#16a34a",
  },
  netPayAmount: {
    fontSize: 32,
    fontWeight: "700",
    color: "#16a34a",
    letterSpacing: 0.5,
  },
  submitButton: {
    backgroundColor: "#0f172a",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0f172a",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  submitText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
