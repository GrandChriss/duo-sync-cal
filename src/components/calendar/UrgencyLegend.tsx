export const UrgencyLegend = () => {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-border px-3 py-1.5">
      <span className="text-xs font-medium text-muted-foreground">Urgency:</span>
      <div className="flex items-center gap-1">
        <div className="h-3 w-3 rounded border-2 border-urgency-high" />
        <span className="text-xs">High</span>
      </div>
      <div className="flex items-center gap-1">
        <div className="h-3 w-3 rounded border-2 border-urgency-medium" />
        <span className="text-xs">Medium</span>
      </div>
      <div className="flex items-center gap-1">
        <div className="h-3 w-3 rounded border-2 border-urgency-low" />
        <span className="text-xs">Low</span>
      </div>
    </div>
  );
};
