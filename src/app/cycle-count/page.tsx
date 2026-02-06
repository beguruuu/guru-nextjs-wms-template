import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { Plus, ClipboardCheck } from "lucide-react";

export default function CycleCountPage() {
  const cycleCounts = [
    {
      id: "CC-2024-045",
      zone: "Zone A",
      assignedTo: "John Doe",
      date: "2024-01-15",
      items: 150,
      completed: 150,
      status: "completed" as const,
      variance: 0,
    },
    {
      id: "CC-2024-046",
      zone: "Zone B",
      assignedTo: "Jane Smith",
      date: "2024-01-15",
      items: 200,
      completed: 120,
      status: "in-progress" as const,
      variance: 2,
    },
    {
      id: "CC-2024-047",
      zone: "Zone C",
      assignedTo: "Mike Johnson",
      date: "2024-01-16",
      items: 100,
      completed: 0,
      status: "pending" as const,
      variance: 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cycle Count</h1>
          <p className="text-muted-foreground">
            Inventory accuracy and cycle counting
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Cycle Count
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Counts</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Scheduled tasks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accuracy Rate</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.2%</div>
            <p className="text-xs text-green-600">+0.5% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Variances</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">Pending resolution</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Cycle Counts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Count ID</TableHead>
                <TableHead>Zone</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Variances</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cycleCounts.map((count) => (
                <TableRow key={count.id}>
                  <TableCell className="font-medium">{count.id}</TableCell>
                  <TableCell>{count.zone}</TableCell>
                  <TableCell>{count.assignedTo}</TableCell>
                  <TableCell>{count.date}</TableCell>
                  <TableCell>
                    {count.completed} / {count.items}
                  </TableCell>
                  <TableCell>
                    <span className={count.variance > 0 ? "text-orange-600 font-medium" : ""}>
                      {count.variance}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={count.status} />
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      {count.status === "completed" ? "Review" : "Continue"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}