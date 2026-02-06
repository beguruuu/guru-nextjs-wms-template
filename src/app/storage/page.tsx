import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Warehouse, MapPin } from "lucide-react";

export default function StoragePage() {
  const warehouses = [
    {
      id: "WH-001",
      name: "Main Warehouse",
      zones: 5,
      capacity: 22700,
      occupied: 15432,
      utilization: 68,
    },
    {
      id: "WH-002",
      name: "Distribution Center",
      zones: 3,
      capacity: 15000,
      occupied: 8500,
      utilization: 57,
    },
  ];

  const zones = [
    { id: "A", name: "Zone A - Fast Moving", capacity: 5000, occupied: 4200, utilization: 84 },
    { id: "B", name: "Zone B - Bulk Storage", capacity: 8000, occupied: 5100, utilization: 64 },
    { id: "C", name: "Zone C - Temperature Control", capacity: 3000, occupied: 2400, utilization: 80 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Storage Management</h1>
          <p className="text-muted-foreground">
            Warehouse zones and location management
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {warehouses.map((warehouse) => (
          <Card key={warehouse.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Warehouse className="h-5 w-5 text-primary" />
                  <CardTitle>{warehouse.name}</CardTitle>
                </div>
                <span className="text-sm text-muted-foreground">{warehouse.id}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Zones</p>
                  <p className="text-2xl font-bold">{warehouse.zones}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Occupied</p>
                  <p className="text-2xl font-bold">{warehouse.occupied.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Capacity</p>
                  <p className="text-2xl font-bold">{warehouse.capacity.toLocaleString()}</p>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Utilization</span>
                  <span className="text-sm font-medium">{warehouse.utilization}%</span>
                </div>
                <Progress value={warehouse.utilization} />
              </div>
              <Button variant="outline" className="w-full">View Details</Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Zone Breakdown - Main Warehouse</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {zones.map((zone) => (
              <div key={zone.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{zone.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {zone.occupied.toLocaleString()} / {zone.capacity.toLocaleString()} locations
                  </span>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Utilization</span>
                    <span className="text-xs font-medium">{zone.utilization}%</span>
                  </div>
                  <Progress value={zone.utilization} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}