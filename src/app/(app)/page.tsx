import React, { Suspense } from "react";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] animate-pulse" />
      }
    >
      <DashboardView />
    </Suspense>
  );
}
