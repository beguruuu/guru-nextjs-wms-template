import { Badge } from "@/components/ui/badge";

type Status = 
  | "pending" 
  | "in-progress" 
  | "completed" 
  | "cancelled" 
  | "available" 
  | "reserved" 
  | "in-transit"
  | "cross-dock";

interface StatusBadgeProps {
  status: Status;
}

const statusConfig: Record<Status, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pending", variant: "outline" },
  "in-progress": { label: "In Progress", variant: "default" },
  completed: { label: "Completed", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  available: { label: "Available", variant: "secondary" },
  reserved: { label: "Reserved", variant: "default" },
  "in-transit": { label: "In Transit", variant: "outline" },
  "cross-dock": { label: "Cross-Dock", variant: "default" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}