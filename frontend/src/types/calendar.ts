export type CalendarEventType = "GOVT_HOLIDAY" | "FESTIVAL" | "OFFICE_EVENT" | "PERSONAL";

export interface CalendarEvent {
  id: string;
  date: string; // ISO string: "2025-01-15"
  title: string;
  type: CalendarEventType;
  description?: string;
}

export interface CalendarDay {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  events: CalendarEvent[];
}

