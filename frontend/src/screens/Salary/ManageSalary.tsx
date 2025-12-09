// src/screens/ManageSalary.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Svg, Path, Circle } from "react-native-svg";
import API from "../../utils/api";

type PayslipItem = {
  employee_id: string;
  name: string;
  basic_salary: string;
  lop?: string | number;
  professional_tax?: string | number;
  income_tax?: string | number;
  salary_month?: string;
};

const recordsPerPage = 10;

// SVG Icons
const PlusIcon = ({ size = 20, color = "#ffffff" }: { size?: number; color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 5v14M5 12h14"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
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

const MoneyIcon = ({ size = 18, color = "#16a34a" }: { size?: number; color?: string }) => (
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

const CalendarIcon = ({ size = 16, color = "#64748b" }: { size?: number; color?: string }) => (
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

export default function ManageSalary() {
  const navigation = useNavigation<any>();
  const [data, setData] = useState<PayslipItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  useEffect(() => {
    fetchSalary();
  }, []);

  const fetchSalary = async () => {
    setLoading(true);
    try {
      const res = await API.get("api/payslip/get_all.php");
      // expected shape: { status: 'success', data: [...] }
      let payload: any = res.data;
      if (payload?.status && Array.isArray(payload.data)) {
        setData(payload.data);
        setTotalPages(Math.max(1, Math.ceil(payload.data.length / recordsPerPage)));
      } else if (Array.isArray(payload)) {
        // fallback: response is array
        setData(payload);
        setTotalPages(Math.max(1, Math.ceil(payload.length / recordsPerPage)));
      } else {
        setData([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("fetchSalary error:", err);
      Alert.alert("Error", "Failed to fetch salary data");
    } finally {
      setLoading(false);
      setPage(1);
    }
  };

  const paginatedData = () => {
    const start = (page - 1) * recordsPerPage;
    return data.slice(start, start + recordsPerPage);
  };

  const formatMonth = (monthStr?: string) => {
    if (!monthStr) return "-";
    try {
      const date = new Date(`${monthStr}-01`);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
      });
    } catch {
      return monthStr;
    }
  };

  const renderItem = ({ item }: { item: PayslipItem }) => {
    // compute values similar to web version
    const salary = Number(item.basic_salary ?? 0);
    const lop = Number(item.lop ?? 0);
    const profTax = Number(item.professional_tax ?? 0);
    const incomeTax = Number(item.income_tax ?? 0);
    const total = salary - profTax - incomeTax - lop;

    return (
      <TouchableOpacity
        style={styles.salaryCard}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("PayslipDetails", {
            employeeId: item.employee_id,
            salary_month: item.salary_month,
          })
        }
      >
        <View style={styles.cardContent}>
          {/* Left Section - Employee Info */}
          <View style={styles.cardLeft}>
            <View style={styles.employeeHeader}>
              <Text style={styles.employeeName} numberOfLines={1}>
                {item.name}
              </Text>
              <View style={styles.empIdBadge}>
                <Text style={styles.empIdText}>{item.employee_id}</Text>
              </View>
            </View>

            <View style={styles.salaryInfo}>
              <View style={styles.salaryRow}>
                <Text style={styles.salaryLabel}>Basic Salary</Text>
                <Text style={styles.salaryAmount}>₹{salary.toFixed(2)}</Text>
              </View>
              <View style={styles.salaryRow}>
                <Text style={styles.salaryLabel}>Deductions</Text>
                <Text style={styles.deductionAmount}>
                  ₹{(profTax + incomeTax + lop).toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={styles.monthContainer}>
              <CalendarIcon size={14} color="#64748b" />
              <Text style={styles.monthText}>{formatMonth(item.salary_month)}</Text>
            </View>
          </View>

          {/* Right Section - Net Pay & Action */}
          <View style={styles.cardRight}>
            <View style={styles.netPayContainer}>
              <Text style={styles.netPayLabel}>Net Pay</Text>
              <Text style={styles.netPayAmount}>
                ₹{isNaN(total) ? "0.00" : total.toFixed(2)}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.viewButton}
              onPress={(e) => {
                e.stopPropagation();
                navigation.navigate("PayslipDetails", {
                  employeeId: item.employee_id,
                  salary_month: item.salary_month,
                });
              }}
              activeOpacity={0.7}
            >
              <ViewIcon size={16} color="#ffffff" />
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
        <View>
          <Text style={styles.title}>Manage Salary</Text>
          <Text style={styles.subtitle}>
            {data.length} {data.length === 1 ? "payslip" : "payslips"} total
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("AddSalary")}
          activeOpacity={0.8}
        >
          <PlusIcon size={18} color="#ffffff" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      {loading ? (
        <View style={styles.loaderBox}>
          <ActivityIndicator size="large" color="#0f172a" />
          <Text style={styles.loaderText}>Loading payslips...</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={paginatedData()}
            keyExtractor={(item, idx) => `${item.employee_id}_${idx}`}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyIcon}>💰</Text>
                <Text style={styles.emptyTitle}>No payslips found</Text>
                <Text style={styles.emptyText}>
                  Add a new payslip to get started
                </Text>
              </View>
            }
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <View style={styles.pagination}>
              <TouchableOpacity
                disabled={page === 1}
                onPress={() => setPage((p) => Math.max(1, p - 1))}
                style={[
                  styles.pageButton,
                  page === 1 && styles.pageButtonDisabled,
                ]}
                activeOpacity={0.7}
              >
                <ChevronLeftIcon
                  size={18}
                  color={page === 1 ? "#9ca3af" : "#111827"}
                />
                <Text
                  style={[
                    styles.pageButtonText,
                    page === 1 && styles.pageButtonTextDisabled,
                  ]}
                >
                  Prev
                </Text>
              </TouchableOpacity>

              <View style={styles.pageInfoContainer}>
                <Text style={styles.pageInfo}>
                  Page {page} of {totalPages}
                </Text>
                <Text style={styles.pageInfoSub}>
                  {paginatedData().length} of {data.length} shown
                </Text>
              </View>

              <TouchableOpacity
                disabled={page === totalPages}
                onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                style={[
                  styles.pageButton,
                  page === totalPages && styles.pageButtonDisabled,
                ]}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.pageButtonText,
                    page === totalPages && styles.pageButtonTextDisabled,
                  ]}
                >
                  Next
                </Text>
                <ChevronRightIcon
                  size={18}
                  color={page === totalPages ? "#9ca3af" : "#111827"}
                />
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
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
  addButton: {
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
  addButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 15,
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
    fontWeight: "500",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  salaryCard: {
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
    marginBottom: 8,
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
  salaryInfo: {
    marginBottom: 8,
    gap: 6,
  },
  salaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  salaryLabel: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "500",
  },
  salaryAmount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
  },
  deductionAmount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#dc2626",
  },
  monthContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  monthText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  cardRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  netPayContainer: {
    alignItems: "flex-end",
  },
  netPayLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "500",
    marginBottom: 4,
  },
  netPayAmount: {
    fontSize: 20,
    fontWeight: "700",
    color: "#16a34a",
  },
  viewButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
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
});
