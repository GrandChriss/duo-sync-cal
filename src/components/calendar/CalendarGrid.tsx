import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, format, isSameMonth } from "date-fns";
import { DayCell } from "./DayCell";
import type { Event, Profile } from "@/types/calendar";

interface CalendarGridProps {
  currentDate: Date;
  profiles: Profile[];
  selectedAssignee: string;
  searchQuery: string;
  showHighUrgencyOnly: boolean;
  onDayClick: (date: Date) => void;
  onEventClick: (event: Event) => void;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const CalendarGrid = ({
  currentDate,
  profiles,
  selectedAssignee,
  searchQuery,
  showHighUrgencyOnly,
  onDayClick,
  onEventClick,
}: CalendarGridProps) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  return (
    <div className="rounded-lg border border-border bg-card">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-border">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="p-3 text-center text-sm font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days Grid */}
      <div className="grid grid-cols-7">
        {days.map((day, index) => (
          <DayCell
            key={day.toISOString()}
            date={day}
            isCurrentMonth={isSameMonth(day, currentDate)}
            profiles={profiles}
            selectedAssignee={selectedAssignee}
            searchQuery={searchQuery}
            showHighUrgencyOnly={showHighUrgencyOnly}
            onDayClick={onDayClick}
            onEventClick={onEventClick}
            isLastInRow={(index + 1) % 7 === 0}
            isLastRow={index >= days.length - 7}
          />
        ))}
      </div>
    </div>
  );
};
