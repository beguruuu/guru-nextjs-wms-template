"use client";

import { useState } from "react";
import { useWMS } from "@/hooks/use-wms";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Plus, Package, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProductForm } from "@/components/product-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  ColumnDef,
} from "@tanstack/react-table";
import type { Product } from "@/types/wms";

const categoryColors: Record<string, string> = {
  lighting: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  wire: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  cable: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  screw: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  fitting: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  switch: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  conduit: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  other: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
};

export default function ProductsPage() {
  const { isLoading, isInitialized, products, locations, addProduct, updateProduct } = useWMS();
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();

  if (!isInitialized || isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: "sku",
      header: "SKU",
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.getValue("sku")}</div>
      ),
    },
    {
      accessorKey: "name",
      header: "Product Name",
      cell: ({ row }) => <div className="font-medium">{row.getValue("name")}</div>,
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => {
        const category = row.getValue("category") as string;
        return (
          <Badge className={categoryColors[category] || categoryColors.other}>
            {category}
          </Badge>
        );
      },
    },
    {
      accessorKey: "unit",
      header: "Unit",
    },
    {
      accessorKey: "minStock",
      header: "Min Stock",
      cell: ({ row }) => <div>{row.getValue("minStock")}</div>,
    },
    {
      accessorKey: "defaultLocationId",
      header: "Default Location",
      cell: ({ row }) => {
        const locationId = row.getValue("defaultLocationId");
        const location = locations.find((l) => l.id === locationId);
        return <div>{location?.code || "-"}</div>;
      },
    },
  ];

  const handleSave = (productData: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
    if (editingProduct) {
      updateProduct(editingProduct.id, productData);
    } else {
      addProduct(productData);
    }
    setFormOpen(false);
    setEditingProduct(undefined);
  };


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground">
            Manage your product catalog and SKUs.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>
      </div>


      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Lighting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter((p) => p.category === "lighting").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Wire & Cable
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter((p) => p.category === "wire" || p.category === "cable").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Hardware
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products.filter((p) => ["screw", "fitting", "switch", "conduit"].includes(p.category)).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Products Table */}
      <DataTable
        columns={columns}
        data={products}
        searchKey="name"
        searchPlaceholder="Search products..."
      />

      {/* Product Form Modal */}
      <ProductForm
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editingProduct}
        onSave={handleSave}
      />
    </div>
  );
}