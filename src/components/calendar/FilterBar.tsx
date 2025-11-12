import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Assignee } from "@/types/calendar";

interface FilterBarProps {
  selectedAssignee: Assignee | "All";
  onAssigneeChange: (assignee: Assignee | "All") => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  showHighUrgencyOnly: boolean;
  onHighUrgencyToggle: (show: boolean) => void;
}

const assigneeOptions: (Assignee | "All")[] = ["All", "Me", "Svajus"];

export const FilterBar = ({
  selectedAssignee,
  onAssigneeChange,
  searchQuery,
  onSearchChange,
  showHighUrgencyOnly,
  onHighUrgencyToggle,
}: FilterBarProps) => {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {/* Assignee Filter */}
      <div className="flex gap-1 rounded-lg border border-border p-1">
        {assigneeOptions.map((option) => (
          <Button
            key={option}
            variant="ghost"
            size="sm"
            onClick={() => onAssigneeChange(option)}
            className={cn(
              "h-8 px-3 text-xs",
              selectedAssignee === option && "bg-accent"
            )}
          >
            {option}
          </Button>
        ))}
      </div>

      {/* Search */}
      <div className="relative flex-1 max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search events..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-8 pl-9 text-xs"
        />
      </div>

      {/* High Urgency Toggle */}
      <div className="flex items-center gap-2">
        <Switch
          id="high-urgency"
          checked={showHighUrgencyOnly}
          onCheckedChange={onHighUrgencyToggle}
        />
        <Label htmlFor="high-urgency" className="text-xs font-medium cursor-pointer">
          High urgency only
        </Label>
      </div>
    </div>
  );
};
