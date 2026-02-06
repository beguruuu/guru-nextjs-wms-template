"use client";

import { useWMS } from "@/hooks/use-wms";
import { StatsCard, StatsGrid } from "@/components/ui/card-stats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  ClipboardList,
  Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Plus } from "lucide-react";
import { format } from "date-fns";

export default function DashboardPage() {
  const { isLoading, isInitialized, getDashboardStats, products, inboundRecords, outboundTasks, salesOrders } = useWMS();

  if (!isInitialized || isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const stats = getDashboardStats();

  const recentInbound = inboundRecords
    .filter(r => r.status === 'pending' || r.status === 'processing')
    .slice(0, 5);

  const pendingOutbound = outboundTasks
    .filter(t => t.status === 'pending' || t.status === 'picking')
    .slice(0, 5);

  const recentOrders = salesOrders
    .sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening in your warehouse today.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/inbound">
            <Button variant="outline">
              <ArrowDownToLine className="h-4 w-4 mr-2" />
              Inbound
            </Button>
          </Link>
          <Link href="/outbound">
            <Button>
              <ArrowUpFromLine className="h-4 w-4 mr-2" />
              Outbound
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <StatsGrid>
        <StatsCard
          title="Total Products"
          value={stats.totalProducts}
          icon={Package}
          description="Active SKUs in catalog"
        />
        <StatsCard
          title="Pending Inbound"
          value={stats.pendingInbound}
          icon={ArrowDownToLine}
          description="Receipts awaiting processing"
        />
        <StatsCard
          title="Pending Outbound"
          value={stats.pendingOutbound}
          icon={ArrowUpFromLine}
          description="Tasks awaiting shipment"
        />
        <StatsCard
          title="Low Stock Items"
          value={stats.lowStockItems}
          icon={AlertTriangle}
          description="Below minimum level"
          trend={{ value: 12, isPositive: false }}
        />
      </StatsGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Inbound */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ArrowDownToLine className="h-5 w-5" />
              Pending Inbound
            </CardTitle>
            <Link href="/inbound">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentInbound.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">
                No pending inbound receipts.
              </p>
            ) : (
              <div className="space-y-3">
                {recentInbound.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{record.receiptNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {record.supplierName}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant={
                          record.status === "pending"
                            ? "secondary"
                            : record.status === "processing"
                            ? "default"
                            : "outline"
                        }
                      >
                        {record.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(record.createdAt), "MMM d, HH:mm")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Outbound */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ArrowUpFromLine className="h-5 w-5" />
              Pending Outbound
            </CardTitle>
            <Link href="/outbound">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {pendingOutbound.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4">
                No pending outbound tasks.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingOutbound.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium">{task.taskNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        Order: {task.orderNumber}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge
                        variant={
                          task.status === "pending"
                            ? "secondary"
                            : task.status === "picking"
                            ? "default"
                            : "outline"
                        }
                      >
                        {task.status}
                      </Badge>
                      <Badge
                        variant={
                          task.priority === "urgent"
                            ? "destructive"
                            : task.priority === "high"
                            ? "default"
                            : "outline"
                        }
                        className="ml-2"
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5" />
            Recent Sales Orders
          </CardTitle>
          <Link href="/orders">
            <Button variant="ghost" size="sm">
              View All <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">
              No recent orders.
            </p>
          ) : (
            <div className="rounded-md border">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left text-sm font-medium">Order #</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Customer</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Items</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="px-4 py-3 font-medium">{order.orderNumber}</td>
                      <td className="px-4 py-3">{order.customerName}</td>
                      <td className="px-4 py-3">{order.items.length} items</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {format(new Date(order.orderDate), "MMM d, yyyy")}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            order.status === "shipped"
                              ? "default"
                              : order.status === "cancelled"
                              ? "destructive"
                              : "secondary"
                          }
                        >
                          {order.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-4">
        <Link href="/products">
          <Button variant="outline" className="w-full h-20 flex-col gap-2">
            <Package className="h-6 w-6" />
            <span>Manage Products</span>
          </Button>
        </Link>
        <Link href="/inventory">
          <Button variant="outline" className="w-full h-20 flex-col gap-2">
            <ClipboardList className="h-6 w-6" />
            <span>View Inventory</span>
          </Button>
        </Link>
        <Link href="/inbound">
          <Button variant="outline" className="w-full h-20 flex-col gap-2">
            <ArrowDownToLine className="h-6 w-6" />
            <span>Receive Goods</span>
          </Button>
        </Link>
        <Link href="/outbound">
          <Button variant="outline" className="w-full h-20 flex-col gap-2">
            <ArrowUpFromLine className="h-6 w-6" />
            <span>Ship Orders</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}