"use client";

import { useWMS } from "@/hooks/use-wms";
import { LoadingScreen } from "@/components/loading-screen";

export function Providers({ children }: { children: React.ReactNode }) {
  const { isLoading } = useWMS();
  
  if (isLoading) {
    return <LoadingScreen />;
  }
  
  return <>{children}</>;
}