import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MapPin } from "lucide-react";

export default function LocationsPage() {
  const locations = [
    { id: "A-01-01", zone: "A", aisle: "01", level: "01", type: "Pallet", status: "Occupied", product: "SKU-001" },
    { id: "A-01-02", zone: "A", aisle: "01", level: "02", type: "Pallet", status: "Empty", product: "-" },
    { id: "A-02-01", zone: "A", aisle: "02", level: "01", type: "Shelf", status: "Occupied", product: "SKU-045" },
    { id: "B-01-01", zone: "B", aisle: "01", level: "01", type: "Bulk", status: "Occupied", product: "SKU-112" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Location Management</h1>
          <p className="text-muted-foreground">
            Warehouse locations and bin mapping
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Location Directory</CardTitle>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search location..."
                className="w-[250px] pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {locations.map((location) => (
              <div key={location.id} className="border rounded-lg p-4 hover:bg-accent/50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{location.id}</p>
                      <p className="text-sm text-muted-foreground">
                        Zone {location.zone} • Aisle {location.aisle} • Level {location.level}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-medium">{location.type}</p>
                      <p className="text-xs text-muted-foreground">{location.product}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      location.status === "Occupied" 
                        ? "bg-blue-100 text-blue-700"
                        : "bg-gray-100 text-gray-700"
                    }`}>
                      {location.status}
                    </span>
                    <Button variant="ghost" size="sm">View</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Locations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">22,700</div>
            <p className="text-xs text-muted-foreground">All warehouses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Occupied</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">15,432</div>
            <p className="text-xs text-muted-foreground">68% utilization</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Available</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7,268</div>
            <p className="text-xs text-muted-foreground">32% available</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Reserved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">324</div>
            <p className="text-xs text-muted-foreground">For special use</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}