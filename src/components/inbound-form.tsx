"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Product, Supplier, Location, InboundItem } from "@/types/wms";
import { generateId } from "@/hooks/use-wms";
import { toast } from "sonner";

interface InboundFormProps {
  products: Product[];
  suppliers: Supplier[];
  locations: Location[];
  onSave: (data: {
    supplierId: string;
    supplierName: string;
    items: Omit<InboundItem, "id">[];
    notes: string;
  }) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InboundForm({
  products,
  suppliers,
  locations,
  onSave,
  open,
  onOpenChange,
}: InboundFormProps) {
  const [supplierId, setSupplierId] = useState("");
  const [items, setItems] = useState<Array<{
    productId: string;
    expectedQty: number;
    receivedQty: number;
    locationId: string;
  }>>([{ productId: "", expectedQty: 1, receivedQty: 1, locationId: "" }]);
  const [notes, setNotes] = useState("");

  const selectedSupplier = suppliers.find((s) => s.id === supplierId);
  const storageLocations = locations.filter((l) => l.type === "shelf" || l.type === "pallet");

  const addItem = () => {
    setItems([...items, { productId: "", expectedQty: 1, receivedQty: 1, locationId: "" }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };

    // Auto-fill location when product is selected
    if (field === "productId") {
      const product = products.find((p) => p.id === value);
      if (product) {
        updated[index].locationId = product.defaultLocationId;
      }
    }

    setItems(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!supplierId) {
      toast.error("Please select a supplier");
      return;
    }

    const validItems = items.filter((item) => item.productId && item.receivedQty > 0);
    if (validItems.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    onSave({
      supplierId,
      supplierName: selectedSupplier?.name || "",
      items: validItems.map((item) => {
        const product = products.find((p) => p.id === item.productId)!;
        const location = locations.find((l) => l.id === item.locationId);
        return {
          productId: item.productId,
          productSku: product.sku,
          productName: product.name,
          expectedQty: item.expectedQty,
          receivedQty: item.receivedQty,
          locationId: item.locationId,
          locationCode: location?.code || "",
          condition: "good" as const,
        };
      }),
      notes,
    });

    toast.success("Inbound record created");
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setSupplierId("");
    setItems([{ productId: "", expectedQty: 1, receivedQty: 1, locationId: "" }]);
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>New Inbound Receipt</DialogTitle>
            <DialogDescription>
              Record goods received from supplier. Enter quantities and storage locations.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            {/* Supplier Selection */}
            <div className="space-y-2">
              <Label htmlFor="supplier">Supplier *</Label>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name} ({supplier.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Items */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Item
                </Button>
              </div>

              {items.map((item, index) => (
                <Card key={index} className="p-4">
                  <div className="grid grid-cols-5 gap-4 items-end">
                    <div className="col-span-2 space-y-2">
                      <Label className="text-xs">Product</Label>
                      <Select
                        value={item.productId}
                        onValueChange={(value) => updateItem(index, "productId", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.sku} - {product.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Expected Qty</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.expectedQty}
                        onChange={(e) => updateItem(index, "expectedQty", parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Received Qty *</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.receivedQty}
                        onChange={(e) => updateItem(index, "receivedQty", parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(index)}
                        disabled={items.length === 1}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3">
                    <Label className="text-xs">Storage Location</Label>
                    <Select
                      value={item.locationId}
                      onValueChange={(value) => updateItem(index, "locationId", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {storageLocations.map((loc) => (
                          <SelectItem key={loc.id} value={loc.id}>
                            {loc.code} - {loc.zone}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </Card>
              ))}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Receipt</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}