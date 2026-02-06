"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Location, Package, AlertTriangle, CheckCircle } from "lucide-react";
import type { Inventory, Location as LocationType, Product } from "@/types/wms";

interface InventoryDetailProps {
  product: Product;
  inventory: Inventory[];
  locations: LocationType[];
}

export function InventoryDetail({ product, inventory, locations }: InventoryDetailProps) {
  const totalOnHand = inventory.reduce((sum, inv) => sum + inv.quantity, 0);
  const totalReserved = inventory.reduce((sum, inv) => sum + inv.reservedQty, 0);
  const totalAvailable = totalOnHand - totalReserved;
  const isLowStock = totalAvailable <= product.minStock;

  return (
    <div className="space-y-6">
      {/* Stock Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              On Hand
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOnHand.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{product.unit}s</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Available
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">
              {totalAvailable.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{product.unit}s ready</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Reserved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">
              {totalReserved.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{product.unit}s allocated</p>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alert */}
      {isLowStock && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200">
                Low Stock Alert
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                Current available stock ({totalAvailable}) is at or below minimum level ({product.minStock}).
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stock by Location */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Location className="h-5 w-5" />
            Stock by Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          {inventory.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">
              No stock available for this product.
            </p>
          ) : (
            <div className="space-y-3">
              {inventory.map((inv) => {
                const location = locations.find((l) => l.id === inv.locationId);
                const locationAvailable = inv.quantity - inv.reservedQty;
                return (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded bg-muted flex items-center justify-center">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">
                          {location?.code || "Unknown Location"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Zone {location?.zone || "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{inv.quantity.toLocaleString()}</p>
                      <div className="flex items-center gap-1 text-sm">
                        {inv.reservedQty > 0 ? (
                          <>
                            <Badge variant="secondary" className="text-xs">
                              {inv.reservedQty} reserved
                            </Badge>
                          </>
                        ) : (
                          <Badge variant="outline" className="text-xs text-emerald-600">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Available
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}