import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Event } from "@/types/calendar";

interface EventPillProps {
  event: Event;
  onClick: () => void;
}

const urgencyColors = {
  high: "border-urgency-high",
  medium: "border-urgency-medium",
  low: "border-urgency-low",
};

export const EventPill = ({ event, onClick }: EventPillProps) => {
  const formatTimeDisplay = () => {
    if (!event.start_time && !event.end_time) return null;
    if (event.start_time && event.end_time) {
      return `${event.start_time} - ${event.end_time}`;
    }
    return event.start_time;
  };

  const timeDisplay = formatTimeDisplay();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            className={cn(
              "w-full rounded border-l-4 bg-secondary px-2 py-1 text-left text-xs transition-colors hover:bg-accent",
              urgencyColors[event.urgency]
            )}
          >
            <div className="flex items-center gap-2">
              {timeDisplay && (
                <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                  {timeDisplay}
                </span>
              )}
              <span className="truncate font-medium">{event.title}</span>
              <span className="ml-auto shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                {event.assignee}
              </span>
            </div>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-semibold">{event.title}</p>
            {timeDisplay && (
              <p className="text-xs font-mono text-muted-foreground">{timeDisplay}</p>
            )}
            {event.description && (
              <p className="text-xs text-muted-foreground">{event.description}</p>
            )}
            <div className="flex gap-2 text-xs">
              <span>Atsakingas: {event.assignee}</span>
              <span>•</span>
              <span className="capitalize">Skubumas: {event.urgency}</span>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
