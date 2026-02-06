"use client";

import { useState } from "react";
import { useWMS } from "@/hooks/use-wms";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ColumnDef,
} from "@tanstack/react-table";
import { Plus, ArrowUpFromLine, Package, CheckCircle, Truck } from "lucide-react";
import { OutboundForm } from "@/components/outbound-form";
import { format } from "date-fns";
import type { OutboundTask, SalesOrder } from "@/types/wms";
import { toast } from "sonner";

const taskStatusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  picking: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  packing: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

const orderStatusColors: Record<string, string> = {
  draft: "bg-gray-100 text-gray-800",
  confirmed: "bg-blue-100 text-blue-800",
  picking: "bg-yellow-100 text-yellow-800",
  packing: "bg-purple-100 text-purple-800",
  shipped: "bg-emerald-100 text-emerald-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function OutboundPage() {
  const {
    isLoading,
    isInitialized,
    products,
    suppliers,
    customers,
    locations,
    salesOrders,
    outboundTasks,
    createSalesOrder,
    reserveInventoryForOrder,
    createOutboundTask,
    completeOutboundTask,
  } = useWMS();
  const [formOpen, setFormOpen] = useState(false);

  if (!isInitialized || isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // Task columns
  const taskColumns: ColumnDef<OutboundTask>[] = [
    {
      accessorKey: "taskNumber",
      header: "Task #",
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.getValue("taskNumber")}</div>
      ),
    },
    {
      accessorKey: "orderNumber",
      header: "Order #",
    },
    {
      accessorKey: "priority",
      header: "Priority",
      cell: ({ row }) => {
        const priority = row.getValue("priority") as string;
        return (
          <Badge
            variant={
              priority === "urgent"
                ? "destructive"
                : priority === "high"
                ? "default"
                : "outline"
            }
          >
            {priority}
          </Badge>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge className={taskStatusColors[status]}>{status}</Badge>
        );
      },
    },
    {
      accessorKey: "items",
      header: "Items",
      cell: ({ row }) => (
        <div>{row.original.items.reduce((sum, i) => sum + i.requiredQty, 0)} units</div>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <div className="text-muted-foreground">
          {format(new Date(row.getValue("createdAt")), "MMM d, HH:mm")}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const task = row.original;
        return (
          <div className="flex gap-2">
            {task.status === "pending" && (
              <Button
                size="sm"
                onClick={() => {
                  // Start picking
                  toast.info(`Started picking for ${task.taskNumber}`);
                }}
              >
                Start Picking
              </Button>
            )}
            {task.status === "picking" && (
              <Button
                size="sm"
                onClick={() => {
                  // Mark as packing
                  toast.info(`Moved to packing for ${task.taskNumber}`);
                }}
              >
                Pack
              </Button>
            )}
            {task.status === "packing" && (
              <Button
                size="sm"
                onClick={() => {
                  completeOutboundTask(task.id);
                  toast.success(`Task ${task.taskNumber} completed and shipped`);
                }}
              >
                <Truck className="h-4 w-4 mr-1" />
                Ship
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  // Order columns
  const orderColumns: ColumnDef<SalesOrder>[] = [
    {
      accessorKey: "orderNumber",
      header: "Order #",
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.getValue("orderNumber")}</div>
      ),
    },
    {
      accessorKey: "customerName",
      header: "Customer",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge className={orderStatusColors[status]}>{status}</Badge>
        );
      },
    },
    {
      accessorKey: "items",
      header: "Items",
      cell: ({ row }) => <div>{row.original.items.length} items</div>,
    },
    {
      accessorKey: "orderDate",
      header: "Date",
      cell: ({ row }) => (
        <div className="text-muted-foreground">
          {format(new Date(row.getValue("orderDate")), "MMM d, yyyy")}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const order = row.original;
        return (
          <div className="flex gap-2">
            {order.status === "draft" && (
              <Button
                size="sm"
                onClick={() => {
                  reserveInventoryForOrder(order.id);
                  toast.success(`Order ${order.orderNumber} confirmed and inventory reserved`);
                }}
              >
                Confirm & Reserve
              </Button>
            )}
            {order.status === "confirmed" && (
              <Button
                size="sm"
                onClick={() => {
                  createOutboundTask(order.id);
                  toast.success(`Picking task created for ${order.orderNumber}`);
                }}
              >
                Create Pick Task
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const pendingTasks = outboundTasks.filter(
    (t) => t.status === "pending" || t.status === "picking" || t.status === "packing"
  );
  const completedTasks = outboundTasks.filter((t) => t.status === "completed");

  const draftOrders = salesOrders.filter((o) => o.status === "draft");
  const activeOrders = salesOrders.filter(
    (o) => o.status !== "draft" && o.status !== "delivered" && o.status !== "cancelled"
  );

  const handleSave = (data: {
    customerId: string;
    customerName: string;
    items: Omit<SalesOrder["items"][0], "id" | "orderId">[];
    deliveryAddress: string;
    notes: string;
  }) => {
    createSalesOrder({
      ...data,
      status: "draft",
      orderDate: new Date(),
      notes: data.notes,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Outbound</h1>
          <p className="text-muted-foreground">
            Manage order picking, packing, and shipping.
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Order
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Package className="h-4 w-4" />
              Pending Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingTasks.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ArrowUpFromLine className="h-4 w-4" />
              Shipped Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completedTasks.filter(
                (t) => t.completedAt && new Date(t.completedAt).toDateString() === new Date().toDateString()
              ).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Draft Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftOrders.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Total This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{salesOrders.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="tasks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="tasks">Picking Tasks ({pendingTasks.length})</TabsTrigger>
          <TabsTrigger value="orders">Sales Orders ({activeOrders.length + draftOrders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Picking Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={taskColumns}
                data={pendingTasks}
                searchKey="taskNumber"
                searchPlaceholder="Search tasks..."
                pageSize={10}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Completed Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={taskColumns}
                data={completedTasks}
                searchKey="taskNumber"
                searchPlaceholder="Search tasks..."
                pageSize={10}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Sales Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={orderColumns}
                data={[...draftOrders, ...activeOrders]}
                searchKey="orderNumber"
                searchPlaceholder="Search orders..."
                pageSize={10}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Outbound Form Modal */}
      <OutboundForm
        open={formOpen}
        onOpenChange={setFormOpen}
        products={products}
        customers={customers}
        locations={locations}
        onSave={handleSave}
      />
    </div>
  );
}