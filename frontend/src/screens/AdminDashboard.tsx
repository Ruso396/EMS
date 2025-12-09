// AdminDashboard.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import axios from 'axios';
import TestTubeChart from './TestTubeChart';

const { width } = Dimensions.get('window');

interface LeaveStats {
  total: number;
  approved: number;
  rejected: number;
  pending: number;
}

interface TodayAttendance {
  present: number;
  absent: number;
}

interface DashboardCardProps {
  title: string;
  value: number | string;
  icon: string;
  bgColor?: string;
  onPress?: () => void;
  small?: boolean;
}

const AdminDashboard: React.FC = () => {
  const [totalEmployees, setTotalEmployees] = useState<number>(0);
  const [leaveStats, setLeaveStats] = useState<LeaveStats>({
    total: 0,
    approved: 0,
    rejected: 0,
    pending: 0,
  });
  const [todayAttendance, setTodayAttendance] = useState<TodayAttendance>({
    present: 0,
    absent: 0,
  });

  useEffect(() => {
    const fetchEmployeeCount = async () => {
      try {
        const response = await axios.get('http://Enter_Your_IP/EMS-backend/api/employee/get_all.php');
        if (Array.isArray(response.data)) {
          setTotalEmployees(response.data.length);
        }
      } catch (error) {
        console.error('Error fetching employee count:', error);
      }
    };

    const fetchLeaveStats = async () => {
      try {
        const response = await axios.get('http://Enter_Your_IP/EMS-backend/api/leave/get.php');
        const leaveList = Array.isArray(response.data) ? response.data : response.data.data;

        if (Array.isArray(leaveList)) {
          const total = leaveList.length;
          const approved = leaveList.filter((leave: any) => leave.status?.toLowerCase() === 'approved').length;
          const rejected = leaveList.filter((leave: any) => leave.status?.toLowerCase() === 'rejected').length;
          const pending = leaveList.filter((leave: any) => leave.status?.toLowerCase() === 'pending').length;

          setLeaveStats({ total, approved, rejected, pending });
        }
      } catch (error) {
        console.error('Error fetching leave data:', error);
      }
    };

    const fetchTodayAttendance = async () => {
      try {
        const response = await axios.post('http://Enter_Your_IP/EMS-backend/api/attendance/get_attendance.php');
        const attendanceList = response.data?.data || [];
        const today = new Date().toISOString().split('T')[0];

        const todayRecords = attendanceList.filter((record: any) => record.date === today);
        const present = todayRecords.filter((record: any) => record.status?.toLowerCase() === 'present').length;
        const absent = todayRecords.filter((record: any) => record.status?.toLowerCase() === 'absent').length;

        setTodayAttendance({ present, absent });
      } catch (error) {
        console.error("Error fetching today's attendance:", error);
      }
    };

    fetchEmployeeCount();
    fetchLeaveStats();
    fetchTodayAttendance();
  }, []);

  const renderIcon = (iconType: string, color = '#fff') => {
    const common = { width: 28, height: 28, viewBox: '0 0 24 24' };
    switch (iconType) {
      case 'user':
        return (
          <Svg {...common}>
            <Path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill={color} />
          </Svg>
        );
      case 'hourglass':
        return (
          <Svg {...common}>
            <Path d="M6 2v6h.01L6 8.01 10 12l-4 4 .01.01H6V22h12v-5.99h-.01L18 16l-4-4 4-3.99-.01-.01H18V2H6z" fill={color} />
          </Svg>
        );
      case 'calendar':
        return (
          <Svg {...common}>
            <Path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" fill={color} />
          </Svg>
        );
      case 'check':
        return (
          <Svg {...common}>
            <Path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill={color} />
          </Svg>
        );
      case 'close':
        return (
          <Svg {...common}>
            <Path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z" fill={color} />
          </Svg>
        );
      case 'calendarTimes':
        return (
          <Svg {...common}>
            <Path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z" fill={color} />
            <Path d="M9.29 13.29L10.59 12l-1.3-1.29 1.42-1.42L12 10.59l1.29-1.3 1.42 1.42L13.41 12l1.3 1.29-1.42 1.42L12 13.41l-1.29 1.3z" fill={color} />
          </Svg>
        );
      default:
        return <Circle cx={12} cy={12} r={10} fill={color} />;
    }
  };

  const DashboardCard: React.FC<DashboardCardProps> = ({ title, value, icon, bgColor = '#4b5563', onPress, small }) => {
    return (
      <TouchableOpacity
        style={[styles.card, small ? styles.cardSmall : styles.cardRegular]}
        onPress={onPress}
        activeOpacity={0.85}
      >
        {/* Decorative circle */}
        <View style={[styles.decorationCircle, { backgroundColor: `${bgColor}33` }]} />
        <View style={[styles.cardTopRow]}>
          <View style={[styles.iconWrap, { backgroundColor: bgColor }]}>{renderIcon(icon)}</View>
          <View style={styles.textWrap}>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardValue}>{value}</Text>
          </View>
        </View>

        {/* optional small footer / progress */}
        {title.toLowerCase().includes('leave') && (
          <View style={styles.cardFooter}>
            <Text style={styles.footerLabel}>Approved</Text>
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressApproved,
                  { width: `${leaveStats.total ? (leaveStats.approved / Math.max(leaveStats.total, 1)) * 100 : 0}%` },
                ]}
              />
              <View
                style={[
                  styles.progressRejected,
                  {
                    width: `${leaveStats.total ? (leaveStats.rejected / Math.max(leaveStats.total, 1)) * 100 : 0}%`,
                  },
                ]}
              />
            </View>
            <View style={styles.footerNumbers}>
              <Text style={styles.footerSmall}>{leaveStats.approved} Approved</Text>
              <Text style={styles.footerSmall}>{leaveStats.rejected} Rejected</Text>
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#f3f4f6" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Vanakkam Admin 👋</Text>
            <Text style={styles.subGreeting}>Overview of employees & leaves</Text>
          </View>

          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{totalEmployees}</Text>
            <Text style={styles.headerBadgeSub}>Employees</Text>
          </View>
        </View>

        {/* Summary Cards row (two columns) */}
        <View style={styles.grid}>
          <DashboardCard
            title="Total Employees"
            value={totalEmployees}
            icon="user"
            bgColor="#2563eb"
            onPress={() => console.log('Total Employees')}
          />
          <DashboardCard
            title="New Leave Requests"
            value={leaveStats.pending}
            icon="hourglass"
            bgColor="#d97706"
            onPress={() => console.log('New leave requests')}
          />
        </View>

        <View style={styles.grid}>
          <DashboardCard
            title="Total Leave Applied"
            value={leaveStats.total}
            icon="calendar"
            bgColor="#7c3aed"
            onPress={() => console.log('All leaves')}
          />
          <DashboardCard
            title="Today's Present"
            value={todayAttendance.present}
            icon="calendar"
            bgColor="#0891b2"
            onPress={() => console.log('Attendance')}
          />
        </View>

        <View style={styles.grid}>
          <DashboardCard
            title="Approved Leaves"
            value={leaveStats.approved}
            icon="check"
            bgColor="#059669"
            onPress={() => console.log('Approved')}
          />
          <DashboardCard
            title="Rejected Leaves"
            value={leaveStats.rejected}
            icon="close"
            bgColor="#ef4444"
            onPress={() => console.log('Rejected')}
          />
        </View>

        {/* Full width card for attendance summary */}
        <View style={styles.fullCard}>
          <View style={styles.fullCardLeft}>
            <Text style={styles.fullCardTitle}>Today's Attendance</Text>
            <Text style={styles.fullCardSub}>
              Present <Text style={styles.bold}>{todayAttendance.present}</Text> • Absent{' '}
              <Text style={styles.bold}>{todayAttendance.absent}</Text>
            </Text>

            <View style={styles.attendanceBars}>
              <View style={styles.attBarLabel}>
                <Text style={styles.small}>Present</Text>
                <Text style={styles.small}>{todayAttendance.present}</Text>
              </View>
              <View style={styles.attProgressBg}>
                <View style={[styles.attPresent, { width: `${Math.min(100, (todayAttendance.present / Math.max(1, todayAttendance.present + todayAttendance.absent)) * 100)}%` }]} />
              </View>

              <View style={[styles.attBarLabel, { marginTop: 8 }]}>
                <Text style={styles.small}>Absent</Text>
                <Text style={styles.small}>{todayAttendance.absent}</Text>
              </View>
              <View style={styles.attProgressBg}>
                <View style={[styles.attAbsent, { width: `${Math.min(100, (todayAttendance.absent / Math.max(1, todayAttendance.present + todayAttendance.absent)) * 100)}%` }]} />
              </View>
            </View>
          </View>

          <View style={styles.fullCardRight}>
            <Svg width={96} height={96} viewBox="0 0 24 24">
              <Circle cx="12" cy="8" r="3.5" fill="#fff" opacity={0.08} />
              <Path d="M12 12c-4.418 0-8 1.79-8 4v2h16v-2c0-2.21-3.582-4-8-4z" fill="#fff" opacity={0.05} />
            </Svg>
          </View>
        </View>

        {/* Chart component unchanged */}
        <View style={styles.chartWrap}>
          <Text style={styles.sectionTitle}>Employee Test Tube Chart</Text>
          <TestTubeChart emp_id="YOUR_EMP_ID" />
        </View>

        <View style={{ height: 48 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f4f6' },
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
  },
  subGreeting: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
  },
  headerBadge: {
    backgroundColor: '#111827',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  headerBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
  },
  headerBadgeSub: {
    color: '#cbd5e1',
    fontSize: 11,
  },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  card: {
    borderRadius: 16,
    padding: 12,
    minHeight: 92,
    overflow: 'hidden',
    backgroundColor: '#fff',
    width: (width - 48) / 2, // two columns with 16px padding & 8px gap
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  cardRegular: {
    padding: 14,
  },
  cardSmall: {
    padding: 10,
    minHeight: 76,
  },
  decorationCircle: {
    position: 'absolute',
    right: -30,
    top: -28,
    width: 96,
    height: 96,
    borderRadius: 48,
    opacity: 0.12,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  textWrap: {
    flex: 1,
  },
  cardTitle: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.85,
  },
  cardValue: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: '800',
    color: '#0b1220',
  },
  cardFooter: {
    marginTop: 12,
  },
  footerLabel: {
    fontSize: 11,
    color: '#475569',
    marginBottom: 6,
  },
  progressBarBackground: {
    height: 10,
    backgroundColor: '#e6edf3',
    borderRadius: 6,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  progressApproved: {
    backgroundColor: '#059669',
    height: '100%',
  },
  progressRejected: {
    backgroundColor: '#ef4444',
    height: '100%',
  },
  footerNumbers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  footerSmall: {
    fontSize: 11,
    color: '#6b7280',
  },

  fullCard: {
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: '#fff',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 8,
  },
  fullCardLeft: {
    flex: 1,
    paddingRight: 12,
  },
  fullCardRight: {
    width: 96,
    height: 96,
    borderRadius: 12,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  fullCardSub: {
    color: '#475569',
    marginTop: 6,
    fontSize: 13,
  },
  bold: { fontWeight: '800', color: '#0f172a' },

  attendanceBars: {
    marginTop: 12,
  },
  attBarLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  attProgressBg: {
    backgroundColor: '#f1f5f9',
    height: 8,
    borderRadius: 6,
    marginTop: 6,
    overflow: 'hidden',
  },
  attPresent: {
    height: '100%',
    backgroundColor: '#059669',
  },
  attAbsent: {
    height: '100%',
    backgroundColor: '#ef4444',
  },

  chartWrap: {
    marginTop: 18,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  small: {
    fontSize: 12,
    color: '#475569',
  },
});

export default AdminDashboard;
