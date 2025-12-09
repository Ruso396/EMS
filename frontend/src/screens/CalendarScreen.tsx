import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from "react-native";
import { Svg, Path, Circle } from "react-native-svg";
import YearMonthHeader from "../components/Calendar/YearMonthHeader";
import CalendarGrid from "../components/Calendar/CalendarGrid";
import AddEventModal from "../components/Calendar/AddEventModal";
import { CalendarEvent } from "../types/calendar";
import { tamilNaduHolidays, getHolidaysForYear } from "../constants/tnHolidays";
import { colors } from "../theme/colors";
import { typography } from "../theme/typography";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Try to use existing logo, fallback to placeholder
let logoImage: any;
try {
  logoImage = require("../../assets/logo bg remove.png");
} catch {
  // Fallback if logo doesn't exist
  logoImage = null;
}

const AddIcon = () => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 5v14m-7-7h14"
      stroke={colors.background}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CalendarScreen: React.FC = () => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  // Load Tamil Nadu holidays and user events
  useEffect(() => {
    const loadAllEvents = async () => {
      const tnHolidays = getHolidaysForYear(currentYear);
      const userEvents = await loadEvents();
      const allEvents = [...tnHolidays, ...userEvents];
      // Remove duplicates based on id
      const uniqueEvents = allEvents.filter(
        (event, index, self) => index === self.findIndex((e) => e.id === event.id)
      );
      setEvents(uniqueEvents);
    };
    loadAllEvents();
  }, [currentYear]);

  const loadEvents = async (): Promise<CalendarEvent[]> => {
    try {
      const stored = await AsyncStorage.getItem("calendar_events");
      if (stored) {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (error) {
      console.warn("Failed to load calendar events:", error);
    }
    return [];
  };

  const saveEvents = async (eventsToSave: CalendarEvent[]) => {
    try {
      // Filter out Tamil Nadu holidays (they have ids starting with "tn-")
      const userEvents = eventsToSave.filter((e) => !e.id.startsWith("tn-"));
      await AsyncStorage.setItem("calendar_events", JSON.stringify(userEvents));
    } catch (error) {
      console.warn("Failed to save calendar events:", error);
    }
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handlePrevYear = () => {
    setCurrentYear(currentYear - 1);
  };

  const handleNextYear = () => {
    setCurrentYear(currentYear + 1);
  };

  const handleDayPress = (date: Date) => {
    setSelectedDate(date);
    // Check if there's a custom event (non-holiday) on this date
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const customEventOnDate = events.find((e) => e.date === dateStr && !e.id.startsWith("tn-"));
    
    // Only open modal if there's a custom event to edit
    // For holidays, just show details in the bottom section
    if (customEventOnDate) {
      setEditingEvent(customEventOnDate);
      setModalVisible(true);
    } else {
      setEditingEvent(null);
      // Don't open modal automatically - let user see holiday details in bottom section
      // User can tap the + button to add a new event
    }
  };

  const handleSaveEvent = (event: CalendarEvent) => {
    const updatedEvents = editingEvent
      ? events.map((e) => (e.id === editingEvent.id ? event : e))
      : [...events, event];
    setEvents(updatedEvents);
    saveEvents(updatedEvents);
    setEditingEvent(null);
  };

  const handleDeleteEvent = (eventId: string) => {
    const updatedEvents = events.filter((e) => e.id !== eventId);
    setEvents(updatedEvents);
    saveEvents(updatedEvents);
    setEditingEvent(null);
  };

  const handleAddEvent = () => {
    setSelectedDate(today);
    setEditingEvent(null);
    setModalVisible(true);
  };

  // Get events for selected date
  const getSelectedDateEvents = (): CalendarEvent[] => {
    if (!selectedDate) return [];
    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`;
    return events.filter((e) => e.date === dateStr);
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return "";
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return date.toLocaleDateString("en-US", options);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          {logoImage ? (
            <Image source={logoImage} style={styles.logo} resizeMode="contain" />
          ) : (
            <View style={styles.logoPlaceholder}>
              <Text style={styles.logoPlaceholderText}>TN Calendar</Text>
            </View>
          )}
        </View>

        {/* Year and Month Header */}
        <YearMonthHeader
          year={currentYear}
          month={currentMonth}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onPrevYear={handlePrevYear}
          onNextYear={handleNextYear}
        />

        {/* Calendar Grid */}
        <CalendarGrid
          year={currentYear}
          month={currentMonth}
          selectedDate={selectedDate}
          events={events}
          onDayPress={handleDayPress}
        />

        {/* Selected Date Events List */}
        {selectedDate && getSelectedDateEvents().length > 0 && (
          <View style={styles.eventsContainer}>
            <Text style={styles.eventsTitle}>
              Events on {formatDate(selectedDate)}
            </Text>
            {getSelectedDateEvents().map((event) => {
              const isHoliday = event.type === "GOVT_HOLIDAY" || event.type === "FESTIVAL";
              return (
                <View key={event.id} style={styles.eventItem}>
                  <View
                    style={[
                      styles.eventTypeIndicator,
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
                  <View style={styles.eventContent}>
                    {/* Event Title */}
                    <Text style={styles.eventTitle}>{event.title}</Text>
                    
                    {/* Reason/Description */}
                    {event.description && (
                      <View style={styles.descriptionContainer}>
                        <Text style={styles.descriptionLabel}>
                          {isHoliday ? "Reason:" : "Description:"}
                        </Text>
                        <Text style={styles.eventDescription}>
                          {event.description}
                        </Text>
                      </View>
                    )}
                    
                    {/* Event Type Badge */}
                    <View style={styles.typeBadgeContainer}>
                      <View
                        style={[
                          styles.typeBadge,
                          {
                            backgroundColor:
                              event.type === "GOVT_HOLIDAY"
                                ? colors.govtHoliday + "15"
                                : event.type === "FESTIVAL"
                                ? colors.festival + "15"
                                : event.type === "OFFICE_EVENT"
                                ? colors.officeEvent + "15"
                                : colors.personal + "15",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.typeBadgeText,
                            {
                              color:
                                event.type === "GOVT_HOLIDAY"
                                  ? colors.govtHoliday
                                  : event.type === "FESTIVAL"
                                  ? colors.festival
                                  : event.type === "OFFICE_EVENT"
                                  ? colors.officeEvent
                                  : colors.personal,
                            },
                          ]}
                        >
                          {event.type === "GOVT_HOLIDAY"
                            ? "Government Holiday"
                            : event.type === "FESTIVAL"
                            ? "Festival"
                            : event.type === "OFFICE_EVENT"
                            ? "Office Event"
                            : "Personal"}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={handleAddEvent}
        activeOpacity={0.8}
      >
        <AddIcon />
      </TouchableOpacity>

      {/* Add/Edit Event Modal */}
      <AddEventModal
        visible={modalVisible}
        date={selectedDate}
        event={editingEvent}
        onClose={() => {
          setModalVisible(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  logo: {
    width: 180,
    height: 60,
  },
  logoPlaceholder: {
    width: 180,
    height: 60,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  logoPlaceholderText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  eventsContainer: {
    marginTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  eventsTitle: {
    ...typography.h4,
    color: colors.textPrimary,
    marginBottom: 16,
  },
  eventItem: {
    flexDirection: "row",
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  eventTypeIndicator: {
    width: 4,
    borderRadius: 2,
    marginRight: 12,
  },
  eventContent: {
    flex: 1,
  },
  eventTitle: {
    ...typography.h4,
    color: colors.textPrimary,
    marginBottom: 8,
    fontWeight: "700",
  },
  descriptionContainer: {
    marginBottom: 12,
  },
  descriptionLabel: {
    ...typography.smallBold,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  eventDescription: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  typeBadgeContainer: {
    marginTop: 4,
  },
  typeBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  typeBadgeText: {
    ...typography.captionBold,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  addButton: {
    position: "absolute",
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default CalendarScreen;

