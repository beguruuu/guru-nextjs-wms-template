"use client";

import { Boxes } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Boxes className="h-8 w-8 text-primary animate-pulse" />
          </div>
          <div className="absolute inset-0 h-16 w-16 rounded-2xl border-4 border-primary/20 animate-ping" />
        </div>
        <div className="text-center">
          <p className="text-lg font-semibold">WMS Pro</p>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    </div>
  );
}