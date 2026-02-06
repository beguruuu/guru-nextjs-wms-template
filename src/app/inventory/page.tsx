"use client";

import { useState } from "react";
import { useWMS } from "@/hooks/use-wms";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Search, Package, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ColumnDef,
} from "@tanstack/react-table";
import type { Inventory } from "@/types/wms";
import { InventoryDetail } from "@/components/inventory-detail";

export default function InventoryPage() {
  const { isLoading, isInitialized, products, inventory, locations, getTotalStock } = useWMS();
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  if (!isInitialized || isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  // Create enriched inventory data
  const enrichedInventory = inventory.map((inv) => {
    const product = products.find((p) => p.id === inv.productId);
    const location = locations.find((l) => l.id === inv.locationId);
    const stock = getTotalStock(inv.productId);
    return {
      ...inv,
      productName: product?.name || "Unknown",
      productSku: product?.sku || "Unknown",
      locationCode: location?.code || "Unknown",
      zone: location?.zone || "N/A",
      category: product?.category || "other",
      unit: product?.unit || "piece",
      onHand: stock.onHand,
      available: stock.available,
      reserved: stock.reserved,
    };
  });

  const columns: ColumnDef<typeof enrichedInventory[0]>[] = [
    {
      accessorKey: "productSku",
      header: "SKU",
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.getValue("productSku")}</div>
      ),
    },
    {
      accessorKey: "productName",
      header: "Product",
      cell: ({ row }) => <div className="font-medium">{row.getValue("productName")}</div>,
    },
    {
      accessorKey: "locationCode",
      header: "Location",
      cell: ({ row }) => (
        <Badge variant="outline">{row.getValue("locationCode")}</Badge>
      ),
    },
    {
      accessorKey: "quantity",
      header: "On Hand",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("quantity").toLocaleString()}</div>
      ),
    },
    {
      accessorKey: "reservedQty",
      header: "Reserved",
      cell: ({ row }) => (
        <div className={row.getValue("reservedQty") > 0 ? "text-amber-600" : ""}>
          {row.getValue("reservedQty").toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: "available",
      header: "Available",
      cell: ({ row }) => {
        const available = row.getValue("available") as number;
        const minStock = products.find(p => p.id === row.original.productId)?.minStock || 0;
        return (
          <div className={available <= minStock ? "text-red-600 font-medium" : "text-emerald-600 font-medium"}>
            {available.toLocaleString()}
          </div>
        );
      },
    },
    {
      accessorKey: "zone",
      header: "Zone",
    },
  ];

  const selectedProductData = products.find(p => p.id === selectedProduct);
  const selectedProductInventory = inventory.filter(i => i.productId === selectedProduct);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
          <p className="text-muted-foreground">
            Track stock levels and locations across your warehouse.
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total SKUs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Locations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{locations.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Low Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {products.filter((p) => {
                const stock = getTotalStock(p.id);
                return stock.available <= p.minStock;
              }).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Out of Stock
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {products.filter((p) => {
                const stock = getTotalStock(p.id);
                return stock.available === 0;
              }).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Inventory List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Stock by Location</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={columns}
                data={enrichedInventory}
                searchKey="productName"
                searchPlaceholder="Search inventory..."
                pageSize={15}
              />
            </CardContent>
          </Card>
        </div>

        {/* Product Detail Panel */}
        <div className="lg:col-span-1">
          {selectedProductData ? (
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Stock Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Selected Product</p>
                    <p className="font-medium">{selectedProductData.name}</p>
                    <p className="text-sm font-mono">{selectedProductData.sku}</p>
                  </div>
                  <InventoryDetail
                    product={selectedProductData}
                    inventory={selectedProductInventory}
                    locations={locations}
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setSelectedProduct(null)}
                  >
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Package className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Click on a product in the list to view detailed stock information.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}