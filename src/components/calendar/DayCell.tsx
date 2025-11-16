import { format, isToday } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import type { Event, Profile } from "@/types/calendar";

interface DayCellProps {
  date: Date;
  isCurrentMonth: boolean;
  profiles: Profile[];
  selectedAssignee: string;
  searchQuery: string;
  showHighUrgencyOnly: boolean;
  onDayClick: (date: Date) => void;
  isLastInRow: boolean;
  isLastRow: boolean;
}

export const DayCell = ({
  date,
  isCurrentMonth,
  profiles,
  selectedAssignee,
  searchQuery,
  showHighUrgencyOnly,
  onDayClick,
  isLastInRow,
  isLastRow,
}: DayCellProps) => {
  const dateStr = format(date, "yyyy-MM-dd");
  
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events", dateStr],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("date", dateStr)
        .order("urgency", { ascending: false })
        .order("created_at", { ascending: true });
      
      if (error) throw error;
      return data as Event[];
    },
  });

  // Apply filters
  const filteredEvents = events.filter((event) => {
    if (selectedAssignee !== "All" && event.user_id !== selectedAssignee) return false;
    if (searchQuery && !event.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (showHighUrgencyOnly && event.urgency !== "high") return false;
    return true;
  });

  const visibleEvents = filteredEvents.slice(0, 15); // Show up to 15 events (3 columns × 5 rows)

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'bg-[hsl(var(--urgency-high))]';
      case 'medium':
        return 'bg-[hsl(var(--urgency-medium))]';
      case 'low':
        return 'bg-[hsl(var(--urgency-low))]';
      default:
        return 'bg-muted';
    }
  };

  return (
    <button
      onClick={() => onDayClick(date)}
      className={cn(
        "min-h-[100px] md:min-h-[110px] lg:min-h-[120px] border-border p-2 transition-colors hover:bg-calendar-hover w-full text-left group",
        !isLastInRow && "border-r",
        !isLastRow && "border-b",
        !isCurrentMonth && "bg-muted/20",
        isToday(date) && "bg-calendar-today/5"
      )}
    >
      <div className="mb-2 flex h-7 w-7 items-center justify-center rounded text-sm">
        <span
          className={cn(
            "font-medium",
            !isCurrentMonth && "text-calendar-other-month",
            isToday(date) && "flex h-7 w-7 items-center justify-center rounded-full bg-calendar-today text-primary-foreground"
          )}
        >
          {format(date, "d")}
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1.5 md:gap-2">
          <div className="space-y-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-1 rounded-full bg-muted/50 animate-pulse w-[90%]" />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1.5 md:gap-2">
          {[0, 1, 2].map((colIndex) => (
            <div key={colIndex} className="space-y-1 flex-1">
              {visibleEvents
                .slice(colIndex * 5, (colIndex + 1) * 5)
                .map((event, idx) => (
                  <div
                    key={event.id}
                    className={cn(
                      "h-1 rounded-full transition-all w-[90%]",
                      getUrgencyColor(event.urgency)
                    )}
                    title={event.title}
                  />
                ))}
              {/* Fill empty slots to maintain layout */}
              {[...Array(Math.max(0, 5 - visibleEvents.slice(colIndex * 5, (colIndex + 1) * 5).length))].map((_, idx) => (
                <div key={`empty-${idx}`} className="h-1" />
              ))}
            </div>
          ))}
        </div>
      )}
      
      {filteredEvents.length > 15 && (
        <div className="mt-2 text-xs text-muted-foreground text-center">
          +{filteredEvents.length - 15} more
        </div>
      )}
    </button>
  );
};
