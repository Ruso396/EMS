// src/screens/PayslipDetails.tsx
import React, { useEffect, useState } from "react";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { Svg, Path, Circle } from "react-native-svg";
import API, { UPLOADS_BASE_URL } from "../../utils/api";

// adjust this import to your real logo path
import PCS from "../../../assets/logo bg remove.png";

type RootStackParamList = {
  PayslipDetails: {
    employeeId: string | number;
    salary_month?: string; // "YYYY-MM"
  };
  ManageSalary: undefined;
};

type PayslipDetailsRouteProp = RouteProp<RootStackParamList, "PayslipDetails">;

type Payslip = {
  employee_id: string;
  name: string;
  designation: string;
  doj: string;
  basic_salary: string;
  professional_tax: string;
  income_tax: string;
  lop: string;
  salary_month: string; // "YYYY-MM"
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

const MoneyIcon = ({ size = 20, color = "#16a34a" }: { size?: number; color?: string }) => (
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

const PayslipDetails: React.FC = () => {
  const route = useRoute<PayslipDetailsRouteProp>();
  const navigation = useNavigation<any>();

  const { employeeId, salary_month: navSalaryMonth } = route.params;
  const [payslip, setPayslip] = useState<Payslip | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!navSalaryMonth) {
      Alert.alert(
        "Missing data",
        "Salary month not provided. Please navigate from Manage Salary page.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("ManageSalary"),
          },
        ]
      );
      return;
    }

    const fetchPayslipDetails = async () => {
      try {
        setLoading(true);
        const res = await API.get("api/payslip/get.php", {
          params: {
            employee_id: employeeId,
            salary_month: navSalaryMonth,
          },
        });

        if (res.data.status === "success" && res.data.data?.length > 0) {
          setPayslip(res.data.data[0] as Payslip);
        } else {
          Alert.alert("Info", "Payslip not found.");
          navigation.goBack();
        }
      } catch (error) {
        Alert.alert("Error", "Error fetching payslip.");
      } finally {
        setLoading(false);
      }
    };

    fetchPayslipDetails();
  }, [employeeId, navSalaryMonth, navigation]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0f172a" />
        <Text style={styles.loadingText}>Loading payslip...</Text>
      </View>
    );
  }

  if (!payslip) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>No payslip data.</Text>
      </View>
    );
  }

  const {
    employee_id,
    name,
    designation,
    doj,
    basic_salary,
    professional_tax,
    income_tax,
    lop,
    salary_month,
  } = payslip;

  const originalBasic = parseFloat(basic_salary || "0");
  const houseRentAllowance = originalBasic * 0.2;
  const transportAllowance = originalBasic * 0.1;
  const finalBasic = originalBasic - houseRentAllowance - transportAllowance;

  const pt = parseFloat(professional_tax || "0");
  const it = parseFloat(income_tax || "0");
  const lopVal = parseFloat(lop || "0");

  const totalEarnings = finalBasic + houseRentAllowance + transportAllowance;
  const totalDeductions = pt + it + lopVal;
  const netPay = totalEarnings - totalDeductions;

  const formattedMonth = (() => {
    try {
      const date = new Date(`${salary_month}-01`);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
      });
    } catch {
      return salary_month;
    }
  })();

  const InfoRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIconContainer}>{icon}</View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );

  const SalaryItem = ({
    label,
    amount,
    type,
  }: {
    label: string;
    amount: number;
    type: "earning" | "deduction";
  }) => (
    <View style={styles.salaryItem}>
      <View style={styles.salaryItemLeft}>
        <View
          style={[
            styles.salaryIconContainer,
            type === "earning" ? styles.earningIcon : styles.deductionIcon,
          ]}
        >
          {type === "earning" ? (
            <TrendingUpIcon size={16} color="#2563eb" />
          ) : (
            <TrendingDownIcon size={16} color="#dc2626" />
          )}
        </View>
        <Text style={styles.salaryItemLabel}>{label}</Text>
      </View>
      <Text
        style={[
          styles.salaryItemAmount,
          type === "earning" ? styles.earningAmount : styles.deductionAmount,
        ]}
      >
        ₹{amount.toFixed(2)}
      </Text>
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Main Card */}
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <Image source={PCS} style={styles.logo} resizeMode="contain" />
          <Text style={styles.title}>Salary Slip</Text>
          <View style={styles.monthContainer}>
            <CalendarIcon size={18} color="#2563eb" />
            <Text style={styles.subtitle}>
              For the Month of{" "}
              <Text style={styles.monthHighlight}>{formattedMonth}</Text>
            </Text>
          </View>
        </View>

        {/* Employee Information Card */}
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Employee Information</Text>
          
          <InfoRow icon={<UserIcon />} label="Name" value={name} />
          <View style={styles.divider} />
          
          <InfoRow icon={<BriefcaseIcon />} label="Designation" value={designation} />
          <View style={styles.divider} />
          
          <InfoRow icon={<IdCardIcon />} label="Employee ID" value={employee_id} />
          <View style={styles.divider} />
          
          <InfoRow icon={<CalendarIcon />} label="Date of Joining" value={doj} />
        </View>

        {/* Earnings Section */}
        <View style={styles.earningsCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconContainer, styles.earningsHeaderIcon]}>
              <TrendingUpIcon size={22} color="#2563eb" />
            </View>
            <Text style={styles.sectionTitle}>Earnings</Text>
          </View>

          <SalaryItem label="Basic Salary" amount={finalBasic} type="earning" />
          <View style={styles.salaryDivider} />
          
          <SalaryItem
            label="House Rent Allowance"
            amount={houseRentAllowance}
            type="earning"
          />
          <View style={styles.salaryDivider} />
          
          <SalaryItem
            label="Transport Allowance"
            amount={transportAllowance}
            type="earning"
          />
          <View style={styles.salaryDivider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Earnings</Text>
            <Text style={styles.totalEarningsAmount}>
              ₹{totalEarnings.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Deductions Section */}
        <View style={styles.deductionsCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIconContainer, styles.deductionsHeaderIcon]}>
              <TrendingDownIcon size={22} color="#dc2626" />
            </View>
            <Text style={styles.sectionTitle}>Deductions</Text>
          </View>

          <SalaryItem label="Professional Tax" amount={pt} type="deduction" />
          <View style={styles.salaryDivider} />
          
          <SalaryItem label="Income Tax" amount={it} type="deduction" />
          <View style={styles.salaryDivider} />
          
          <SalaryItem label="Loss of Pay" amount={lopVal} type="deduction" />
          <View style={styles.salaryDivider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Deductions</Text>
            <Text style={styles.totalDeductionsAmount}>
              ₹{totalDeductions.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Net Pay Card */}
        <View style={styles.netPayCard}>
          <View style={styles.netPayHeader}>
            <MoneyIcon size={28} color="#16a34a" />
            <Text style={styles.netPayLabel}>Net Pay</Text>
          </View>
          <Text style={styles.netPayAmount}>₹{netPay.toFixed(2)}</Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            This is a computer-generated payslip and does not require signature.
          </Text>
          <Text style={styles.copyRight}>
            © 2025 Pavitha Consultancy Services
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

export default PayslipDetails;

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 40,
    backgroundColor: "#f3f4f6",
  },
  centered: {
    flex: 1,
    minHeight: 200,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f3f4f6",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  emptyText: {
    fontSize: 16,
    color: "#64748b",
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
  },
  header: {
    alignItems: "center",
    marginBottom: 28,
    paddingBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: "#f1f5f9",
  },
  logo: {
    width: 140,
    height: 45,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  monthContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  subtitle: {
    fontSize: 15,
    color: "#64748b",
    fontWeight: "500",
  },
  monthHighlight: {
    color: "#2563eb",
    fontWeight: "700",
  },
  infoCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1e293b",
  },
  divider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 12,
    marginLeft: 52,
  },
  earningsCard: {
    backgroundColor: "#eff6ff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "#bfdbfe",
  },
  deductionsCard: {
    backgroundColor: "#fef2f2",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: "#fecaca",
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
  salaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  salaryItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  salaryIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  earningIcon: {
    backgroundColor: "#dbeafe",
  },
  deductionIcon: {
    backgroundColor: "#fee2e2",
  },
  salaryItemLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#475569",
    flex: 1,
  },
  salaryItemAmount: {
    fontSize: 15,
    fontWeight: "700",
  },
  earningAmount: {
    color: "#2563eb",
  },
  deductionAmount: {
    color: "#dc2626",
  },
  salaryDivider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginLeft: 48,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: "#cbd5e1",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  totalEarningsAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2563eb",
  },
  totalDeductionsAmount: {
    fontSize: 18,
    fontWeight: "700",
    color: "#dc2626",
  },
  netPayCard: {
    backgroundColor: "#f0fdf4",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginBottom: 20,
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
    marginBottom: 12,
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
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 16,
    alignItems: "center",
  },
  footerText: {
    fontSize: 11,
    color: "#64748b",
    marginBottom: 8,
    textAlign: "center",
    lineHeight: 16,
  },
  copyRight: {
    fontSize: 11,
    fontWeight: "600",
    color: "#2563eb",
  },
});
