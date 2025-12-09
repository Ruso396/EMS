import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { CalendarEvent } from "../../types/calendar";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

type DayCellProps = {
  day: number | null;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  events: CalendarEvent[];
  onPress: () => void;
};

const DayCell: React.FC<DayCellProps> = ({
  day,
  isCurrentMonth,
  isToday,
  isSelected,
  events,
  onPress,
}) => {
  if (day === null) {
    return <View style={styles.emptyCell} />;
  }

  // Get event indicators (max 3 dots)
  const eventIndicators = events.slice(0, 3);
  const hasMoreEvents = events.length > 3;

  // Determine cell style
  let cellStyle = styles.cell;
  let textStyle = styles.dayText;

  if (!isCurrentMonth) {
    cellStyle = [styles.cell, styles.otherMonthCell];
    textStyle = [styles.dayText, styles.otherMonthText];
  } else if (isSelected) {
    cellStyle = [styles.cell, styles.selectedCell];
    textStyle = [styles.dayText, styles.selectedText];
  } else if (isToday) {
    cellStyle = [styles.cell, styles.todayCell];
    textStyle = [styles.dayText, styles.todayText];
  }

  return (
    <TouchableOpacity
      style={cellStyle}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!isCurrentMonth}
    >
      <Text style={textStyle}>{day}</Text>
      
      {/* Event Indicators */}
      {isCurrentMonth && eventIndicators.length > 0 && (
        <View style={styles.eventIndicators}>
          {eventIndicators.map((event, index) => (
            <View
              key={event.id}
              style={[
                styles.eventDot,
                {
                  backgroundColor:
                    event.type === "GOVT_HOLIDAY"
                      ? colors.govtHoliday
                      : event.type === "FESTIVAL"
                      ? colors.festival
                      : event.type === "OFFICE_EVENT"
                      ? colors.officeEvent
                      : colors.personal,
                },
              ]}
            />
          ))}
          {hasMoreEvents && (
            <Text style={styles.moreEventsText}>+{events.length - 3}</Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  emptyCell: {
    flex: 1,
    aspectRatio: 1,
    margin: 2,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    margin: 2,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.borderLight,
    minHeight: 44,
    paddingVertical: 4,
  },
  otherMonthCell: {
    backgroundColor: colors.backgroundTertiary,
    opacity: 0.4,
  },
  todayCell: {
    backgroundColor: colors.todayBackground,
    borderColor: colors.today,
    borderWidth: 2,
  },
  selectedCell: {
    backgroundColor: colors.selectedDayBackground,
    borderColor: colors.selectedDay,
    borderWidth: 2,
  },
  dayText: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  otherMonthText: {
    color: colors.textTertiary,
  },
  todayText: {
    color: colors.today,
    fontWeight: "700",
  },
  selectedText: {
    color: colors.selectedDay,
    fontWeight: "700",
  },
  eventIndicators: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    marginTop: 2,
    gap: 2,
  },
  eventDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 1,
  },
  moreEventsText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: 2,
  },
});

export default DayCell;

