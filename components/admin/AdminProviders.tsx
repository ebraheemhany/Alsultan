"use client";

import { DirectionProvider } from "@base-ui/react/direction-provider";
import { ThemeProvider } from "@/components/layout/ThemeProvider";

export function AdminProviders({ children }: { children: React.ReactNode }) {
  return (
    <DirectionProvider direction="rtl">
      <ThemeProvider>{children}</ThemeProvider>
    </DirectionProvider>
  );
}
