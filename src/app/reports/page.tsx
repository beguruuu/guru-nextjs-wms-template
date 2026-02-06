import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileText } from "lucide-react";

export default function ReportsPage() {
  const reportCategories = [
    {
      title: "Inventory Reports",
      reports: [
        { name: "Current Stock Levels", description: "All items with on-hand quantities" },
        { name: "Inventory Valuation", description: "Total inventory value by category" },
        { name: "Stock Movement", description: "Inbound and outbound transactions" },
      ],
    },
    {
      title: "Operations Reports",
      reports: [
        { name: "Receiving Performance", description: "Inbound processing metrics" },
        { name: "Fulfillment Accuracy", description: "Outbound order accuracy rates" },
        { name: "Cycle Count Results", description: "Inventory accuracy tracking" },
      ],
    },
    {
      title: "Utilization Reports",
      reports: [
        { name: "Warehouse Capacity", description: "Space utilization by zone" },
        { name: "Cross-Dock Performance", description: "Direct flow efficiency" },
        { name: "Labor Productivity", description: "Staff performance metrics" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
        <p className="text-muted-foreground">
          Generate and export warehouse operational reports
        </p>
      </div>

      <div className="space-y-6">
        {reportCategories.map((category) => (
          <Card key={category.title}>
            <CardHeader>
              <CardTitle>{category.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {category.reports.map((report) => (
                  <div key={report.name} className="flex items-center justify-between border rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{report.name}</p>
                        <p className="text-sm text-muted-foreground">{report.description}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="mr-2 h-4 w-4" />
                      Generate
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}