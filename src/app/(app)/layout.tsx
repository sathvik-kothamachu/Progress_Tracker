import React from "react";
import { TrackerProvider } from "@/components/providers/tracker-provider";
import { AppShell } from "@/components/layout/app-shell";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TrackerProvider>
      <AppShell>{children}</AppShell>
    </TrackerProvider>
  );
}
