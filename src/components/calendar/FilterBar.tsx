import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Profile } from "@/types/calendar";

interface FilterBarProps {
  profiles: Profile[];
  selectedAssignee: string;
  onAssigneeChange: (assignee: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const FilterBar = ({
  profiles,
  selectedAssignee,
  onAssigneeChange,
  searchQuery,
  onSearchChange,
}: FilterBarProps) => {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {/* Assignee Filter */}
      <Select value={selectedAssignee} onValueChange={onAssigneeChange}>
        <SelectTrigger className="w-[80px] h-8 text-xs">
          <SelectValue placeholder="Filtruoti pagal vartotoją" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">Visi</SelectItem>
          {profiles.map((profile) => (
            <SelectItem key={profile.id} value={profile.id}>
              {profile.full_name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Search */}
      <div className="relative flex-1 max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Ieškoti įvykių..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-8 pl-9 text-xs"
        />
      </div>
    </div>
  );
};
