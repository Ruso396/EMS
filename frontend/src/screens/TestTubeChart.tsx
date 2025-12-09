import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity, Modal, FlatList } from 'react-native';
import Svg, { G, Path, Circle, Text as SvgText } from 'react-native-svg';
import axios from 'axios';

interface MonthData {
  month: string;
  value: number;
  percentage: number;
  isHighest: boolean;
}

interface TestTubeChartProps {
  emp_id: string | number;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PIE_SIZE = Math.min(280, SCREEN_WIDTH - 80);
const PIE_RADIUS = PIE_SIZE / 2;
const INNER_RADIUS = PIE_RADIUS * 0.5; // Donut inner radius
const CENTER_X = PIE_SIZE / 2;
const CENTER_Y = PIE_SIZE / 2;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const TestTubeChart: React.FC<TestTubeChartProps> = ({ emp_id }) => {
  const [monthsData, setMonthsData] = useState<MonthData[]>([]);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(new Date().getMonth());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [monthPresent, setMonthPresent] = useState(0);
  const [monthAbsent, setMonthAbsent] = useState(0);
  const [monthAttendance, setMonthAttendance] = useState(0);
  
  const dayLabels = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.post(
          "http://Enter_Your_IP/EMS-backend/api/attendance/get_barchart.php",
          { emp_id }
        );

        if (response.data.status) {
          const presentCounts = response.data.data.present;
          const labels = response.data.data.labels;

          const data: MonthData[] = labels.map((month: string, index: number) => {
            const value = presentCounts[index] || 0;
            const percentage = Math.round((value / 31) * 100);
            return {
              month: dayLabels[index] || month.substring(0, 3).toUpperCase(),
              value,
              percentage,
              isHighest: false,
            };
          });

          setMonthsData(data);
          
          // Calculate initial month stats
          updateMonthStats(data, selectedMonthIndex);
        }
      } catch (error) {
        console.error('Error fetching chart data:', error);
      }
    };

    fetchData();
  }, [emp_id]);

  useEffect(() => {
    if (monthsData.length > 0) {
      updateMonthStats(monthsData, selectedMonthIndex);
    }
  }, [selectedMonthIndex, monthsData]);

  const updateMonthStats = (data: MonthData[], monthIndex: number) => {
    const monthData = data[monthIndex] || { value: 0, percentage: 0 };
    const present = monthData.value || 0;
    const totalDays = 31;
    const absent = totalDays - present;
    const attendance = monthData.percentage || 0;

    setMonthPresent(present);
    setMonthAbsent(absent);
    setMonthAttendance(attendance);
  };

  // Calculate donut chart paths
  const calculateDonutSlice = (startAngle: number, endAngle: number, outerRadius: number, innerRadius: number) => {
    const startOuter = {
      x: CENTER_X + outerRadius * Math.cos((startAngle * Math.PI) / 180),
      y: CENTER_Y + outerRadius * Math.sin((startAngle * Math.PI) / 180),
    };
    const endOuter = {
      x: CENTER_X + outerRadius * Math.cos((endAngle * Math.PI) / 180),
      y: CENTER_Y + outerRadius * Math.sin((endAngle * Math.PI) / 180),
    };
    const startInner = {
      x: CENTER_X + innerRadius * Math.cos((endAngle * Math.PI) / 180),
      y: CENTER_Y + innerRadius * Math.sin((endAngle * Math.PI) / 180),
    };
    const endInner = {
      x: CENTER_X + innerRadius * Math.cos((startAngle * Math.PI) / 180),
      y: CENTER_Y + innerRadius * Math.sin((startAngle * Math.PI) / 180),
    };
    
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;

    return `M ${startOuter.x} ${startOuter.y} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endOuter.x} ${endOuter.y} L ${startInner.x} ${startInner.y} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${endInner.x} ${endInner.y} Z`;
  };

  // Get label position for donut slice
  const getLabelPosition = (angle: number, radius: number) => {
    const labelRadius = (PIE_RADIUS + INNER_RADIUS) / 2; // Middle of donut
    return {
      x: CENTER_X + labelRadius * Math.cos((angle * Math.PI) / 180),
      y: CENTER_Y + labelRadius * Math.sin((angle * Math.PI) / 180),
    };
  };

  // Calculate donut segments
  const totalDays = 31;
  const presentPercent = totalDays > 0 ? (monthPresent / totalDays) * 100 : 0;
  const absentPercent = totalDays > 0 ? (monthAbsent / totalDays) * 100 : 0;
  const attendancePercent = monthAttendance;

  // Ensure percentages add up to exactly 100%
  const normalizedPresent = Math.max(0, Math.min(100, presentPercent));
  const normalizedAbsent = Math.max(0, Math.min(100, absentPercent));
  const totalPercent = normalizedPresent + normalizedAbsent;
  
  // Normalize to ensure they add up to exactly 100%
  const finalPresent = totalPercent > 0 ? (normalizedPresent / totalPercent) * 100 : 0;
  const finalAbsent = totalPercent > 0 ? (normalizedAbsent / totalPercent) * 100 : 100 - finalPresent;

  // Create 2 segments: Present (Green), Absent (Red)
  // Attendance percentage is shown in the center
  const segments = [
    {
      label: 'Present',
      percentage: Math.round(finalPresent),
      color: '#3ddc84', // Green
      angle: (finalPresent / 100) * 360,
    },
    {
      label: 'Absent',
      percentage: Math.round(finalAbsent),
      color: '#ef4444', // Red
      angle: (finalAbsent / 100) * 360,
    },
  ];

  let currentAngle = -90; // Start from top
  const donutSlices = segments.map((segment, index) => {
    const startAngle = currentAngle;
    const endAngle = currentAngle + segment.angle;
    const midAngle = (startAngle + endAngle) / 2;
    const labelPos = getLabelPosition(midAngle, PIE_RADIUS);
    
    currentAngle = endAngle;

    return {
      ...segment,
      path: calculateDonutSlice(startAngle, endAngle, PIE_RADIUS - 2, INNER_RADIUS + 2),
      labelPos,
      midAngle,
      startAngle,
      endAngle,
    };
  });

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Month Selector */}
      <View style={styles.monthSelectorContainer}>
        <TouchableOpacity
          style={styles.monthSelector}
          onPress={() => setShowMonthPicker(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.monthSelectorText}>{MONTHS[selectedMonthIndex]}</Text>
          <Svg width={16} height={16} viewBox="0 0 24 24" style={styles.dropdownIcon}>
            <Path
              d="M6 9l6 6 6-6"
              stroke="#6B7280"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </TouchableOpacity>
      </View>

      {/* Pie Chart Card */}
      <View style={styles.chartCard}>
        <View style={styles.pieChartContainer}>
          <Svg width={PIE_SIZE} height={PIE_SIZE} viewBox={`0 0 ${PIE_SIZE} ${PIE_SIZE}`}>
            <G>
              {/* Donut slices */}
              {donutSlices.map((slice, index) => (
                <Path
                  key={index}
                  d={slice.path}
                  fill={slice.color}
                  stroke="#FFFFFF"
                  strokeWidth={3}
                />
              ))}
              
              {/* Percentage labels inside segments */}
              {donutSlices.map((slice, index) => {
                if (slice.percentage >= 3) { // Only show label if segment is >= 3%
                  return (
                    <SvgText
                      key={`label-${index}`}
                      x={slice.labelPos.x}
                      y={slice.labelPos.y + 4}
                      fontSize="13"
                      fill="#FFFFFF"
                      textAnchor="middle"
                      fontWeight="700"
                      fontFamily="System"
                    >
                      {slice.percentage}%
                    </SvgText>
                  );
                }
                return null;
              })}
              
              {/* Center percentage - Blue color for Attendance */}
              <SvgText
                x={CENTER_X}
                y={CENTER_Y - 6}
                fontSize="28"
                fill="#4f67ff"
                textAnchor="middle"
                fontWeight="700"
                fontFamily="System"
              >
                {Math.round(attendancePercent)}%
              </SvgText>
              <SvgText
                x={CENTER_X}
                y={CENTER_Y + 18}
                fontSize="13"
                fill="#4f67ff"
                textAnchor="middle"
                fontWeight="600"
                fontFamily="System"
              >
                Attendance
              </SvgText>
            </G>
          </Svg>
        </View>
      </View>

      {/* Three Summary Rows */}
      <View style={styles.rowsContainer}>
        {/* Present Row */}
        <View style={styles.rowCard}>
          <View style={styles.rowContent}>
            <View style={styles.rowIconContainer}>
              <Svg width={22} height={22} viewBox="0 0 24 24">
                <Path
                  d="M20 6L9 17l-5-5"
                  stroke="#3ddc84"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            </View>
            <View style={styles.rowTextContainer}>
              <Text style={styles.rowLabel} numberOfLines={1}>Present</Text>
            </View>
            <View style={styles.rowValueContainer}>
              <Text style={styles.rowValue}>{Math.round((monthPresent / 31) * 100)}%</Text>
            </View>
          </View>
        </View>

        {/* Absent Row */}
        <View style={styles.rowCard}>
          <View style={styles.rowContent}>
            <View style={styles.rowIconContainer}>
              <Svg width={22} height={22} viewBox="0 0 24 24">
                <Path
                  d="M18 6L6 18M6 6l12 12"
                  stroke="#ef4444"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            </View>
            <View style={styles.rowTextContainer}>
              <Text style={styles.rowLabel} numberOfLines={1}>Absent</Text>
            </View>
            <View style={styles.rowValueContainer}>
              <Text style={styles.rowValue}>{Math.round((monthAbsent / 31) * 100)}%</Text>
            </View>
          </View>
        </View>

        {/* Attendance Row */}
        <View style={styles.rowCard}>
          <View style={styles.rowContent}>
            <View style={styles.rowIconContainer}>
              <Svg width={22} height={22} viewBox="0 0 24 24">
                <Path
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  stroke="#4f67ff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </Svg>
            </View>
            <View style={styles.rowTextContainer}>
              <Text style={styles.rowLabel} numberOfLines={1}>Attendance</Text>
            </View>
            <View style={styles.rowValueContainer}>
              <Text style={[styles.rowValue, styles.rowValueHighlight]}>{Math.round(attendancePercent)}%</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Month Picker Modal */}
      <Modal
        visible={showMonthPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowMonthPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMonthPicker(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Month</Text>
            <FlatList
              data={MONTHS}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item, index }) => (
                <TouchableOpacity
                  style={[
                    styles.monthOption,
                    selectedMonthIndex === index && styles.monthOptionSelected
                  ]}
                  onPress={() => {
                    setSelectedMonthIndex(index);
                    setShowMonthPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.monthOptionText,
                      selectedMonthIndex === index && styles.monthOptionTextSelected
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  monthSelectorContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minWidth: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  monthSelectorText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'System',
    marginRight: 8,
  },
  dropdownIcon: {
    marginLeft: 'auto',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  pieChartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowsContainer: {
    gap: 12,
  },
  rowCard: {
    width: '100%',
    minHeight: 68,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
    justifyContent: 'center',
  },
  rowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rowTextContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  rowLabel: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '700',
    fontFamily: 'System',
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  rowValueContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    flexShrink: 0,
    minWidth: 50,
  },
  rowValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    fontFamily: 'System',
    letterSpacing: -0.3,
    textAlign: 'right',
  },
  rowValueHighlight: {
    color: '#4f67ff',
    fontSize: 17,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '80%',
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
    fontFamily: 'System',
  },
  monthOption: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginBottom: 4,
  },
  monthOptionSelected: {
    backgroundColor: 'rgba(79,103,255,0.1)',
  },
  monthOptionText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
    fontFamily: 'System',
  },
  monthOptionTextSelected: {
    color: '#4f67ff',
    fontWeight: '700',
  },
});

export default TestTubeChart;
