import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Svg, Path } from "react-native-svg";
import { CalendarEvent, CalendarEventType } from "../../types/calendar";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

type AddEventModalProps = {
  visible: boolean;
  date: Date | null;
  event: CalendarEvent | null;
  onClose: () => void;
  onSave: (event: CalendarEvent) => void;
  onDelete?: (eventId: string) => void;
};

const eventTypes: { label: string; value: CalendarEventType; color: string }[] = [
  { label: "Office Event", value: "OFFICE_EVENT", color: colors.officeEvent },
  { label: "Personal", value: "PERSONAL", color: colors.personal },
];

const CloseIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 6L6 18M6 6l12 12"
      stroke={colors.textPrimary}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const AddEventModal: React.FC<AddEventModalProps> = ({
  visible,
  date,
  event,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState(event?.title || "");
  const [description, setDescription] = useState(event?.description || "");
  const [selectedType, setSelectedType] = useState<CalendarEventType>(
    event?.type || "OFFICE_EVENT"
  );

  React.useEffect(() => {
    if (event) {
      setTitle(event.title);
      setDescription(event.description || "");
      setSelectedType(event.type);
    } else {
      setTitle("");
      setDescription("");
      setSelectedType("OFFICE_EVENT");
    }
  }, [event, visible]);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter an event title");
      return;
    }

    if (!date) {
      Alert.alert("Error", "No date selected");
      return;
    }

    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    const eventData: CalendarEvent = {
      id: event?.id || `event-${Date.now()}`,
      date: dateStr,
      title: title.trim(),
      type: selectedType,
      description: description.trim() || undefined,
    };

    onSave(eventData);
    onClose();
  };

  const handleDelete = () => {
    if (!event || !onDelete) return;

    Alert.alert(
      "Delete Event",
      "Are you sure you want to delete this event?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            onDelete(event.id);
            onClose();
          },
        },
      ]
    );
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
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.overlayTouchable}
            activeOpacity={1}
            onPress={onClose}
          />
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>
                {event ? "Edit Event" : "Add Event"}
              </Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <CloseIcon />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
            >
              {/* Date Display */}
              {date && (
                <View style={styles.dateContainer}>
                  <Text style={styles.dateLabel}>Date</Text>
                  <Text style={styles.dateText}>{formatDate(date)}</Text>
                </View>
              )}

              {/* Title Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Title *</Text>
                <TextInput
                  style={styles.input}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Enter event title"
                  placeholderTextColor={colors.textTertiary}
                  returnKeyType="next"
                />
              </View>

              {/* Event Type Selection */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Event Type</Text>
                <View style={styles.typeContainer}>
                  {eventTypes.map((type) => (
                    <TouchableOpacity
                      key={type.value}
                      style={[
                        styles.typeButton,
                        selectedType === type.value && {
                          backgroundColor: type.color + "20",
                          borderColor: type.color,
                          borderWidth: 2,
                        },
                      ]}
                      onPress={() => setSelectedType(type.value)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[
                          styles.typeIndicator,
                          { backgroundColor: type.color },
                        ]}
                      />
                      <Text
                        style={[
                          styles.typeButtonText,
                          selectedType === type.value && {
                            color: type.color,
                            fontWeight: "600",
                          },
                        ]}
                      >
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Description Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Description (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Enter event description"
                  placeholderTextColor={colors.textTertiary}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  returnKeyType="done"
                />
              </View>
            </ScrollView>

            {/* Footer Actions */}
            <View style={styles.footer}>
              {event && onDelete && (
                <TouchableOpacity
                  style={[styles.button, styles.deleteButton]}
                  onPress={handleDelete}
                  activeOpacity={0.7}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              )}
              <View style={styles.footerRight}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={onClose}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={handleSave}
                  activeOpacity={0.7}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  overlayTouchable: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
    minHeight: "50%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.backgroundSecondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  dateContainer: {
    marginTop: 20,
    marginBottom: 16,
    padding: 16,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  dateText: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    ...typography.smallBold,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  input: {
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 12,
  },
  typeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  typeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1.5,
    borderColor: colors.border,
    minWidth: 140,
    marginBottom: 8,
  },
  typeIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  typeButtonText: {
    ...typography.smallMedium,
    color: colors.textPrimary,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerRight: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
  },
  cancelButton: {
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelButtonText: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
  },
  saveButton: {
    backgroundColor: colors.primary,
  },
  saveButtonText: {
    ...typography.bodyMedium,
    color: colors.background,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: colors.error + "15",
    borderWidth: 1,
    borderColor: colors.error,
  },
  deleteButtonText: {
    ...typography.bodyMedium,
    color: colors.error,
    fontWeight: "600",
  },
});

export default AddEventModal;

