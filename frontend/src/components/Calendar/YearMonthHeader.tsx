import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Svg, Path } from "react-native-svg";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

type YearMonthHeaderProps = {
  year: number;
  month: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onPrevYear: () => void;
  onNextYear: () => void;
};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const ChevronLeftIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 18l-6-6 6-6"
      stroke={colors.textPrimary}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ChevronRightIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18l6-6-6-6"
      stroke={colors.textPrimary}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const YearMonthHeader: React.FC<YearMonthHeaderProps> = ({
  year,
  month,
  onPrevMonth,
  onNextMonth,
  onPrevYear,
  onNextYear,
}) => {
  return (
    <View style={styles.container}>
      {/* Year Navigation */}
      <View style={styles.yearContainer}>
        <TouchableOpacity
          onPress={onPrevYear}
          style={styles.navButton}
          activeOpacity={0.7}
        >
          <ChevronLeftIcon />
        </TouchableOpacity>
        
        <Text style={styles.yearText}>{year}</Text>
        
        <TouchableOpacity
          onPress={onNextYear}
          style={styles.navButton}
          activeOpacity={0.7}
        >
          <ChevronRightIcon />
        </TouchableOpacity>
      </View>

      {/* Month Navigation */}
      <View style={styles.monthContainer}>
        <TouchableOpacity
          onPress={onPrevMonth}
          style={styles.navButton}
          activeOpacity={0.7}
        >
          <ChevronLeftIcon />
        </TouchableOpacity>
        
        <Text style={styles.monthText}>{monthNames[month]}</Text>
        
        <TouchableOpacity
          onPress={onNextMonth}
          style={styles.navButton}
          activeOpacity={0.7}
        >
          <ChevronRightIcon />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  yearContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  monthContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  navButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  yearText: {
    ...typography.h3,
    color: colors.textPrimary,
    marginHorizontal: 20,
    minWidth: 80,
    textAlign: "center",
  },
  monthText: {
    ...typography.h4,
    color: colors.textPrimary,
    marginHorizontal: 20,
    minWidth: 120,
    textAlign: "center",
  },
});

export default YearMonthHeader;

