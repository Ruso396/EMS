// src/screens/PaySlip.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import API from "../../utils/api"; // keep your existing API wrapper
import { Svg, Path, Circle } from "react-native-svg";

type RawSlip = {
  id?: string | number;
  employee_id?: string;
  name?: string;
  designation?: string;
  doj?: string;
  basic_salary?: string | number;
  professional_tax?: string | number;
  income_tax?: string | number;
  lop?: string | number;
  salary_month?: string; // "YYYY-MM"
  [k: string]: any;
};

export default function PaySlip() {
  const [loading, setLoading] = useState<boolean>(true);
  const [allPayslips, setAllPayslips] = useState<{
    fullMonths: string[];
    originalSlips: RawSlip[];
  } | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedSlip, setSelectedSlip] = useState<RawSlip | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const raw = await AsyncStorage.getItem("user");
        const user = raw ? JSON.parse(raw) : null;
        const empId = user?.emp_id ?? user?.id;
        if (!empId) {
          Alert.alert("Error", "Employee not found in local storage.");
          setLoading(false);
          return;
        }

        const res = await API.get(`api/payslip/get.php?employee_id=${empId}`);
        if (res?.data?.status === "success" && Array.isArray(res.data.data)) {
          const data: RawSlip[] = res.data.data.slice();

          // sort ascending by salary_month
          data.sort((a: RawSlip, b: RawSlip) =>
            new Date((a.salary_month ?? "") + "-01").getTime() - new Date((b.salary_month ?? "") + "-01").getTime()
          );

          // build full month list from first payslip to current month
          const firstMonth = data.length ? new Date((data[0].salary_month ?? "") + "-01") : new Date();
          const lastMonth = new Date();
          const cursor = new Date(firstMonth);
          const fullMonths: string[] = [];
          while (
            cursor.getFullYear() < lastMonth.getFullYear() ||
            (cursor.getFullYear() === lastMonth.getFullYear() && cursor.getMonth() <= lastMonth.getMonth())
          ) {
            const ym = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
            fullMonths.push(ym);
            cursor.setMonth(cursor.getMonth() + 1);
          }

          setAllPayslips({ fullMonths, originalSlips: data });

          // default pick latest month
          const latest = fullMonths[fullMonths.length - 1];
          setSelectedMonth(latest);

          // pick matching slip or closest earlier slip
          const closest = getClosestSlip(data, latest);
          if (closest) setSelectedSlip({ ...closest, salary_month: latest });
          else setSelectedSlip(null);
        } else {
          setAllPayslips({ fullMonths: [], originalSlips: [] });
          setSelectedSlip(null);
        }
      } catch (err) {
        console.error("Payslip fetch error", err);
        Alert.alert("Error", "Failed to load payslip data.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // helper to pick closest slip <= targetMonth
  const getClosestSlip = (slips: RawSlip[], targetMonth: string): RawSlip | null => {
    if (!slips || slips.length === 0) return null;
    const filtered = slips.filter((p) => new Date((p.salary_month ?? "") + "-01").getTime() <= new Date(targetMonth + "-01").getTime());
    if (filtered.length === 0) return null;
    return filtered[filtered.length - 1];
  };

  // when user chooses a month, update selectedSlip accordingly
  const onSelectMonth = (ym: string) => {
    if (!allPayslips) return;
    setSelectedMonth(ym);
    const matched = allPayslips.originalSlips.find((s) => s.salary_month === ym);
    if (matched) {
      setSelectedSlip({ ...matched, salary_month: ym });
    } else {
      // choose closest earlier slip (so payslip shows last available values but labeled with selected month)
      const closest = getClosestSlip(allPayslips.originalSlips, ym);
      if (closest) setSelectedSlip({ ...closest, salary_month: ym });
      else setSelectedSlip(null);
    }
  };

  // compute amounts (safe casts)
  const monetary = (v: any) => {
    const n = Number(v ?? 0);
    if (Number.isNaN(n)) return 0;
    return n;
  };

  const computed = useMemo(() => {
    if (!selectedSlip) return null;

    const originalBasic = monetary(selectedSlip.basic_salary);
    const houseRentAllowance = originalBasic * 0.2;
    const transportAllowance = originalBasic * 0.1;
    // finalBasic matches original web formula (originalBasic - HRA - transport)
    const finalBasic = originalBasic - houseRentAllowance - transportAllowance;

    const pt = monetary(selectedSlip.professional_tax);
    const it = monetary(selectedSlip.income_tax);
    const lopVal = monetary(selectedSlip.lop);

    const totalEarnings = finalBasic + houseRentAllowance + transportAllowance;
    const totalDeductions = pt + it + lopVal;
    const netPay = totalEarnings - totalDeductions;

    return {
      originalBasic,
      finalBasic,
      houseRentAllowance,
      transportAllowance,
      pt,
      it,
      lopVal,
      totalEarnings,
      totalDeductions,
      netPay,
    };
  }, [selectedSlip]);

  const handleDownload = () => {
    Alert.alert(
      "Download / Print",
      "Mobile apps cannot use window.print(). To add PDF export or printing, install and integrate `expo-print` or `react-native-print`. Do you want me to add an example using expo-print?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Yes, add example", onPress: () => Alert.alert("Next step", "Tell me and I will add expo-print code.") },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#101c3d" />
        <Text style={{ marginTop: 16, fontSize: 15, color: "#64748b", fontWeight: "500" }}>
          Loading payslips...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.container}>
        {/* Month selector */}
        <View style={styles.controls}>
          <Text style={styles.selectLabel}>Select Month</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.monthsRow}>
            {(allPayslips?.fullMonths ?? []).map((m) => {
              const isActive = m === selectedMonth;
              const label = new Date(m + "-01").toLocaleDateString(undefined, { month: "short", year: "numeric" });
              return (
                <TouchableOpacity
                  key={m}
                  style={[styles.monthBtn, isActive ? styles.monthBtnActive : null]}
                  onPress={() => onSelectMonth(m)}
                >
                  <Text style={[styles.monthBtnText, isActive ? styles.monthBtnTextActive : null]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity style={styles.downloadBtn} onPress={handleDownload}>
            <Svg width={18} height={18} viewBox="0 0 24 24">
              <Path d="M12 3v12" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              <Path d="M7 10l5 5 5-5" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              <Path d="M21 21H3" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <Text style={styles.downloadText}>Download / Print</Text>
          </TouchableOpacity>
        </View>

        {/* Payslip card */}
        {!selectedSlip || !computed ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No payslip available for this month.</Text>
          </View>
        ) : (
          <View style={styles.payslipCard}>
            {/* Header */}
            <View style={styles.headerBlock}>
              <View>
                <Text style={styles.companyName}>Pavitha Consultancy Services</Text>
                <Text style={styles.payslipTitle}>Salary Slip</Text>
                <Text style={styles.forMonth}>
                  For the month of{" "}
                  <Text style={styles.monthHighlight}>
                    {new Date((selectedSlip.salary_month ?? selectedMonth) + "-01").toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                  </Text>
                </Text>
              </View>
            </View>

            {/* Employee info */}
            <View style={styles.infoRow}>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Name</Text>
                <Text style={styles.infoValue}>{selectedSlip.name}</Text>
                <Text style={styles.infoLabel}>Designation</Text>
                <Text style={styles.infoValue}>{selectedSlip.designation}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Employee ID</Text>
                <Text style={styles.infoValue}>{selectedSlip.employee_id}</Text>
                <Text style={styles.infoLabel}>Date of Joining</Text>
                <Text style={styles.infoValue}>{selectedSlip.doj}</Text>
              </View>
            </View>

            {/* Earnings / Deductions */}
            <View style={styles.tableLike}>
              <View style={[styles.tableRow, styles.tableHeader]}>
                <Text style={[styles.cell, styles.leftCell]}>Earnings</Text>
                <Text style={[styles.cell, styles.rightCell]}>Amount (₹)</Text>
                <Text style={[styles.cell, styles.leftCell]}>Deductions</Text>
                <Text style={[styles.cell, styles.rightCell]}>Amount (₹)</Text>
              </View>

              <View style={styles.tableRow}>
                <Text style={[styles.cell, styles.leftCell]}>Basic Salary</Text>
                <Text style={[styles.cell, styles.rightCell]}>{computed.finalBasic.toFixed(2)}</Text>
                <Text style={[styles.cell, styles.leftCell]}>Professional Tax</Text>
                <Text style={[styles.cell, styles.rightCell]}>{computed.pt.toFixed(2)}</Text>
              </View>

              <View style={styles.tableRow}>
                <Text style={[styles.cell, styles.leftCell]}>House Rent Allowance</Text>
                <Text style={[styles.cell, styles.rightCell]}>{computed.houseRentAllowance.toFixed(2)}</Text>
                <Text style={[styles.cell, styles.leftCell]}>Income Tax</Text>
                <Text style={[styles.cell, styles.rightCell]}>{computed.it.toFixed(2)}</Text>
              </View>

              <View style={styles.tableRow}>
                <Text style={[styles.cell, styles.leftCell]}>Transport Allowance</Text>
                <Text style={[styles.cell, styles.rightCell]}>{computed.transportAllowance.toFixed(2)}</Text>
                <Text style={[styles.cell, styles.leftCell]}>Loss of Pay</Text>
                <Text style={[styles.cell, styles.rightCell]}>{computed.lopVal.toFixed(2)}</Text>
              </View>

              <View style={[styles.tableRow, styles.totalRow]}>
                <Text style={[styles.cell, styles.leftCell]}>Total Earnings</Text>
                <Text style={[styles.cell, styles.rightCell]}>{computed.totalEarnings.toFixed(2)}</Text>
                <Text style={[styles.cell, styles.leftCell]}>Total Deductions</Text>
                <Text style={[styles.cell, styles.rightCell]}>{computed.totalDeductions.toFixed(2)}</Text>
              </View>
            </View>

            {/* Net pay */}
            <View style={styles.netRow}>
              <Text style={styles.netText}>Net Pay</Text>
              <Text style={styles.netAmount}>₹{computed.netPay.toFixed(2)}</Text>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>This is a computer generated payslip and does not require a signature.</Text>
              <Text style={[styles.footerText, { color: "#2563eb", marginTop: 6 }]}>© 2025 Pavitha Consultancy Services</Text>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

/* ----------------- styles ----------------- */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f8fafc" },
  container: { padding: 20 },

  center: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    paddingTop: 40,
    backgroundColor: "#f8fafc",
  },

  controls: { marginBottom: 20 },
  selectLabel: { 
    fontWeight: "700", 
    color: "#0f172a", 
    marginBottom: 12,
    fontSize: 15,
    letterSpacing: 0.3,
  },
  monthsRow: { paddingVertical: 8, alignItems: "center" },
  monthBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: "#ffffff",
    marginRight: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  monthBtnActive: {
    backgroundColor: "#101c3d",
    borderColor: "#101c3d",
    shadowColor: "#101c3d",
    shadowOpacity: 0.2,
  },
  monthBtnText: { color: "#0f172a", fontWeight: "700", fontSize: 14, letterSpacing: 0.2 },
  monthBtnTextActive: { color: "#fff" },

  downloadBtn: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8 as any,
    backgroundColor: "#101c3d",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignSelf: "flex-start",
    shadowColor: "#101c3d",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  downloadText: { color: "#fff", marginLeft: 6, fontWeight: "700", fontSize: 15, letterSpacing: 0.3 },

  emptyCard: {
    backgroundColor: "#ffffff",
    padding: 32,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    alignItems: "center",
  },
  emptyText: { color: "#dc2626", fontWeight: "700", fontSize: 15, letterSpacing: 0.2 },

  payslipCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  headerBlock: {
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: "#f1f5f9",
  },
  companyName: { fontWeight: "800", fontSize: 18, color: "#0f172a", letterSpacing: 0.5 },
  payslipTitle: { fontSize: 24, fontWeight: "900", marginTop: 8, color: "#0f172a", letterSpacing: 0.5 },
  forMonth: { marginTop: 8, color: "#64748b", fontSize: 14, fontWeight: "500" },
  monthHighlight: { color: "#2563eb", fontWeight: "800", fontSize: 15 },

  infoRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  infoCol: { flex: 1 },
  infoLabel: { color: "#94a3b8", fontSize: 12, fontWeight: "600", marginBottom: 6, letterSpacing: 0.2 },
  infoValue: { fontWeight: "700", color: "#0f172a", fontSize: 15, letterSpacing: 0.2 },

  tableLike: { 
    borderWidth: 1.5, 
    borderColor: "#e2e8f0", 
    borderRadius: 12, 
    overflow: "hidden", 
    marginTop: 8,
    backgroundColor: "#ffffff",
  },
  tableHeader: { backgroundColor: "#f8fafc", borderBottomWidth: 2, borderBottomColor: "#e2e8f0" },
  tableRow: { 
    flexDirection: "row", 
    paddingVertical: 14, 
    paddingHorizontal: 12, 
    borderBottomWidth: 1, 
    borderColor: "#f1f5f9",
  },
  cell: { flex: 1 },
  leftCell: { textAlign: "left", fontWeight: "600", color: "#475569", fontSize: 14, letterSpacing: 0.2 },
  rightCell: { textAlign: "right", fontWeight: "700", color: "#0f172a", fontSize: 14, letterSpacing: 0.2 },
  totalRow: { 
    backgroundColor: "#f8fafc", 
    borderTopWidth: 2, 
    borderColor: "#e2e8f0",
    paddingVertical: 16,
  },

  netRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginTop: 20, 
    paddingVertical: 16,
    paddingHorizontal: 4,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  netText: { fontSize: 18, fontWeight: "800", color: "#0f172a", letterSpacing: 0.3 },
  netAmount: { fontSize: 24, fontWeight: "900", color: "#16a34a", letterSpacing: 0.5 },

  footer: { marginTop: 24, alignItems: "center", paddingTop: 20, borderTopWidth: 1, borderTopColor: "#f1f5f9" },
  footerText: { fontSize: 12, color: "#94a3b8", fontWeight: "500", lineHeight: 18 },
});
