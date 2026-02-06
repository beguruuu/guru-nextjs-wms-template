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
import { Plus, ArrowDownToLine, CheckCircle, Clock, FileText } from "lucide-react";
import { InboundForm } from "@/components/inbound-form";
import { format } from "date-fns";
import type { InboundRecord } from "@/types/wms";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  processing: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export default function InboundPage() {
  const { isLoading, isInitialized, products, suppliers, locations, inboundRecords, createInboundRecord, completeInbound } = useWMS();
  const [formOpen, setFormOpen] = useState(false);

  if (!isInitialized || isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const columns: ColumnDef<InboundRecord>[] = [
    {
      accessorKey: "receiptNumber",
      header: "Receipt #",
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.getValue("receiptNumber")}</div>
      ),
    },
    {
      accessorKey: "supplierName",
      header: "Supplier",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge className={statusColors[status] || "bg-gray-100"}>
            {status}
          </Badge>
        );
      },
    },
    {
      accessorKey: "items",
      header: "Items",
      cell: ({ row }) => <div>{row.original.items.length} items</div>,
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <div className="text-muted-foreground">
          {format(new Date(row.getValue("createdAt")), "MMM d, yyyy HH:mm")}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const record = row.original;
        return (
          <div className="flex gap-2">
            {record.status === "pending" || record.status === "processing" ? (
              <Button
                size="sm"
                onClick={() => {
                  completeInbound(record.id);
                  toast.success(`Receipt ${record.receiptNumber} completed`);
                }}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Complete
              </Button>
            ) : null}
          </div>
        );
      },
    },
  ];

  const pendingRecords = inboundRecords.filter(
    (r) => r.status === "pending" || r.status === "processing"
  );
  const completedRecords = inboundRecords.filter((r) => r.status === "completed");

  const handleSave = (data: {
    supplierId: string;
    supplierName: string;
    items: Omit<InboundRecord["items"][0], "id">[];
    notes: string;
  }) => {
    createInboundRecord({
      ...data,
      status: "pending",
      createdBy: "Admin",
      notes: data.notes,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inbound</h1>
          <p className="text-muted-foreground">
            Receive goods from suppliers and update inventory.
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Receipt
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingRecords.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Completed Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completedRecords.filter(
                (r) => r.completedAt && new Date(r.completedAt).toDateString() === new Date().toDateString()
              ).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Total This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inboundRecords.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ArrowDownToLine className="h-4 w-4" />
              Items Received
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {completedRecords.reduce(
                (sum, r) => sum + r.items.reduce((s, i) => s + i.receivedQty, 0),
                0
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Records Table */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({pendingRecords.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedRecords.length})
          </TabsTrigger>
          <TabsTrigger value="all">All ({inboundRecords.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          <Card>
            <CardContent className="pt-6">
              <DataTable
                columns={columns}
                data={pendingRecords}
                searchKey="receiptNumber"
                searchPlaceholder="Search receipts..."
                pageSize={10}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed">
          <Card>
            <CardContent className="pt-6">
              <DataTable
                columns={columns}
                data={completedRecords}
                searchKey="receiptNumber"
                searchPlaceholder="Search receipts..."
                pageSize={10}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all">
          <Card>
            <CardContent className="pt-6">
              <DataTable
                columns={columns}
                data={inboundRecords}
                searchKey="receiptNumber"
                searchPlaceholder="Search receipts..."
                pageSize={10}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Inbound Form Modal */}
      <InboundForm
        open={formOpen}
        onOpenChange={setFormOpen}
        products={products}
        suppliers={suppliers}
        locations={locations}
        onSave={handleSave}
      />
    </div>
  );
}