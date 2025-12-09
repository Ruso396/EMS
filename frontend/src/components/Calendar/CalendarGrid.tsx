import React from "react";
import { View, Text, StyleSheet } from "react-native";
import DayCell from "./DayCell";
import { CalendarEvent } from "../../types/calendar";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

type CalendarGridProps = {
  year: number;
  month: number;
  selectedDate: Date | null;
  events: CalendarEvent[];
  onDayPress: (date: Date) => void;
};

const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CalendarGrid: React.FC<CalendarGridProps> = ({
  year,
  month,
  selectedDate,
  events,
  onDayPress,
}) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get first day of the month
  const firstDay = new Date(year, month, 1);
  const startingWeekday = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.

  // Get last day of the month
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();

  // Get last day of previous month (for padding)
  const prevMonthLastDay = new Date(year, month, 0);
  const daysInPrevMonth = prevMonthLastDay.getDate();

  // Build calendar days array
  const calendarDays: (number | null)[] = [];

  // Add days from previous month
  for (let i = startingWeekday - 1; i >= 0; i--) {
    calendarDays.push(daysInPrevMonth - i);
  }

  // Add days from current month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  // Add days from next month to fill the grid (6 rows = 42 cells)
  const remainingCells = 42 - calendarDays.length;
  for (let day = 1; day <= remainingCells; day++) {
    calendarDays.push(day);
  }

  // Group into weeks (7 days per row)
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  // Helper to check if a date is today
  const isToday = (day: number | null, isPrevMonth: boolean, isNextMonth: boolean): boolean => {
    if (day === null) return false;
    const date = new Date(year, isPrevMonth ? month - 1 : isNextMonth ? month + 1 : month, day);
    date.setHours(0, 0, 0, 0);
    return date.getTime() === today.getTime();
  };

  // Helper to check if a date is selected
  const isSelected = (day: number | null, isPrevMonth: boolean, isNextMonth: boolean): boolean => {
    if (!selectedDate || day === null) return false;
    const date = new Date(year, isPrevMonth ? month - 1 : isNextMonth ? month + 1 : month, day);
    date.setHours(0, 0, 0, 0);
    const selDate = new Date(selectedDate);
    selDate.setHours(0, 0, 0, 0);
    return date.getTime() === selDate.getTime();
  };

  // Helper to get events for a specific date
  const getEventsForDate = (day: number | null, isPrevMonth: boolean, isNextMonth: boolean): CalendarEvent[] => {
    if (day === null) return [];
    const date = new Date(year, isPrevMonth ? month - 1 : isNextMonth ? month + 1 : month, day);
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return events.filter((event) => event.date === dateStr);
  };

  // Helper to create date object
  const createDate = (day: number, isPrevMonth: boolean, isNextMonth: boolean): Date => {
    return new Date(year, isPrevMonth ? month - 1 : isNextMonth ? month + 1 : month, day);
  };

  return (
    <View style={styles.container}>
      {/* Weekday Labels */}
      <View style={styles.weekdayRow}>
        {weekdayLabels.map((label, index) => (
          <View key={index} style={styles.weekdayCell}>
            <Text
              style={[
                styles.weekdayLabel,
                (index === 0 || index === 6) && styles.weekendLabel,
              ]}
            >
              {label}
            </Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.grid}>
        {weeks.map((week, weekIndex) => (
          <View key={weekIndex} style={styles.weekRow}>
            {week.map((day, dayIndex) => {
              const isPrevMonth = weekIndex === 0 && dayIndex < startingWeekday;
              const isNextMonth = weekIndex >= Math.ceil((startingWeekday + daysInMonth) / 7);
              const isCurrentMonth = !isPrevMonth && !isNextMonth;

              return (
                <DayCell
                  key={`${weekIndex}-${dayIndex}`}
                  day={day}
                  isCurrentMonth={isCurrentMonth}
                  isToday={isToday(day, isPrevMonth, isNextMonth)}
                  isSelected={isSelected(day, isPrevMonth, isNextMonth)}
                  events={getEventsForDate(day, isPrevMonth, isNextMonth)}
                  onPress={() => {
                    if (day !== null) {
                      onDayPress(createDate(day, isPrevMonth, isNextMonth));
                    }
                  }}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  weekdayLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    textTransform: "uppercase",
  },
  weekendLabel: {
    color: colors.weekend,
  },
  grid: {
    marginTop: 4,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
});

export default CalendarGrid;

