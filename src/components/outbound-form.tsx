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
import { Plus, Trash2, CheckCircle2, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Customer, Product, Location, SalesOrderItem } from "@/types/wms";
import { generateId } from "@/hooks/use-wms";
import { toast } from "sonner";

interface OutboundFormProps {
  customers: Customer[];
  products: Product[];
  locations: Location[];
  onSave: (data: {
    customerId: string;
    customerName: string;
    items: Omit<SalesOrderItem, "id" | "orderId">[];
    deliveryAddress: string;
    notes: string;
  }) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OutboundForm({
  customers,
  products,
  locations,
  onSave,
  open,
  onOpenChange,
}: OutboundFormProps) {
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState<Array<{
    productId: string;
    qty: number;
    locationId: string;
  }>>([{ productId: "", qty: 1, locationId: "" }]);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const selectedCustomer = customers.find((c) => c.id === customerId);
  const storageLocations = locations.filter((l) => l.type === "shelf" || l.type === "pallet");

  const addItem = () => {
    setItems([...items, { productId: "", qty: 1, locationId: "" }]);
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

    if (!customerId) {
      toast.error("Please select a customer");
      return;
    }

    const validItems = items.filter((item) => item.productId && item.qty > 0);
    if (validItems.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    onSave({
      customerId,
      customerName: selectedCustomer?.name || "",
      items: validItems.map((item) => {
        const product = products.find((p) => p.id === item.productId)!;
        const location = locations.find((l) => l.id === item.locationId);
        return {
          productId: item.productId,
          productSku: product.sku,
          productName: product.name,
          qty: item.qty,
          pickedQty: 0,
          unit: product.unit,
          locationId: item.locationId,
          locationCode: location?.code || "",
        };
      }),
      deliveryAddress: deliveryAddress || selectedCustomer?.address || "",
      notes,
    });

    toast.success("Sales order created");
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setCustomerId("");
    setItems([{ productId: "", qty: 1, locationId: "" }]);
    setDeliveryAddress("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>New Sales Order</DialogTitle>
            <DialogDescription>
              Create a new outbound order for customer fulfillment.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            {/* Customer Selection */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customer">Customer *</Label>
                <Select value={customerId} onValueChange={setCustomerId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} ({customer.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Delivery Address</Label>
                <Input
                  id="address"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={selectedCustomer?.address || "Enter address"}
                />
              </div>
            </div>

            {/* Items */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Order Items</Label>
                <Button type="button" variant="outline" size="sm" onClick={addItem}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Item
                </Button>
              </div>

              {items.map((item, index) => (
                <Card key={index} className="p-4">
                  <div className="grid grid-cols-4 gap-4 items-end">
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
                      <Label className="text-xs">Quantity *</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => updateItem(index, "qty", parseInt(e.target.value) || 0)}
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
                    <Label className="text-xs">Pick Location</Label>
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
            <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
              <Package className="h-4 w-4 mr-2" />
              Create Order
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}