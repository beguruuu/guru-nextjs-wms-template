import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage system configuration and preferences
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Warehouse Configuration</CardTitle>
          <CardDescription>Default warehouse and location settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="default-warehouse">Default Warehouse</Label>
            <Input id="default-warehouse" defaultValue="WH-001 - Main Warehouse" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cycle-count-frequency">Cycle Count Frequency (days)</Label>
            <Input id="cycle-count-frequency" type="number" defaultValue="30" />
          </div>
          <Button>Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Cross-Dock Rules</CardTitle>
          <CardDescription>Configure automatic routing for cross-docking</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between border rounded-lg p-4">
            <div>
              <p className="font-medium">Enable Auto Cross-Dock</p>
              <p className="text-sm text-muted-foreground">Automatically route matching PO to SO</p>
            </div>
            <Button variant="outline">Configure</Button>
          </div>
          <div className="flex items-center justify-between border rounded-lg p-4">
            <div>
              <p className="font-medium">Priority Customers</p>
              <p className="text-sm text-muted-foreground">Fast-track orders for specific customers</p>
            </div>
            <Button variant="outline">Manage</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}