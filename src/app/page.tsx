import { MetricCard } from "@/components/metric-card";
import {
  Package,
  TruckIcon,
  PackageOpen,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Dashboard() {
  // Mock data - in real app, this would come from API
  const metrics = {
    totalInventory: "45,231",
    inboundToday: 12,
    outboundPending: 28,
    lowStockItems: 5,
  };

  const recentActivities = [
    { id: 1, type: "Inbound", ref: "PO-2024-001", action: "Received", time: "2 mins ago" },
    { id: 2, type: "Outbound", ref: "SO-2024-156", action: "Picked", time: "15 mins ago" },
    { id: 3, type: "Cross-Dock", ref: "PO-2024-002", action: "Routed to SO-2024-157", time: "1 hour ago" },
    { id: 4, type: "Inventory", ref: "CC-2024-045", action: "Cycle count completed", time: "2 hours ago" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Warehouse operations overview and key metrics
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Inventory"
          value={metrics.totalInventory}
          description="Units in all warehouses"
          icon={Package}
          trend={{ value: 12.5, isPositive: true }}
        />
        <MetricCard
          title="Inbound Today"
          value={metrics.inboundToday}
          description="Purchase orders received"
          icon={TruckIcon}
          trend={{ value: -5.2, isPositive: false }}
        />
        <MetricCard
          title="Pending Outbound"
          value={metrics.outboundPending}
          description="Orders to fulfill"
          icon={PackageOpen}
        />
        <MetricCard
          title="Low Stock Alerts"
          value={metrics.lowStockItems}
          description="Items below threshold"
          icon={AlertTriangle}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>Latest warehouse operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <Activity className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{activity.type}</p>
                      <p className="text-xs text-muted-foreground">{activity.ref}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common warehouse tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/inbound">
              <Button className="w-full justify-start" variant="outline">
                <ArrowDownRight className="mr-2 h-4 w-4" />
                Receive Inbound
              </Button>
            </Link>
            <Link href="/outbound">
              <Button className="w-full justify-start" variant="outline">
                <ArrowUpRight className="mr-2 h-4 w-4" />
                Process Outbound
              </Button>
            </Link>
            <Link href="/cycle-count">
              <Button className="w-full justify-start" variant="outline">
                <Package className="mr-2 h-4 w-4" />
                Start Cycle Count
              </Button>
            </Link>
            <Link href="/inventory">
              <Button className="w-full justify-start" variant="outline">
                <Activity className="mr-2 h-4 w-4" />
                View Inventory
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Storage Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68%</div>
            <div className="mt-2 h-2 w-full rounded-full bg-secondary">
              <div className="h-2 w-[68%] rounded-full bg-primary"></div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              15,432 / 22,700 locations occupied
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Cross-Dock Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24%</div>
            <p className="mt-1 text-xs text-green-600">+8% from last month</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Direct inbound to outbound routing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Order Accuracy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.2%</div>
            <p className="mt-1 text-xs text-green-600">Above target (98%)</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Last 30 days performance
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}