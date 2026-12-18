import React from "react";
import { cn } from "@/lib/utils";
import type { PriorityLevel, SessionStatus } from "@/types/tracker";
import { priorityLabel } from "@/lib/calculations";

export function PriorityBadge({
  priority,
  className,
}: {
  priority: PriorityLevel;
  className?: string;
}) {
  const styles =
    priority === "very_high"
      ? "border-[#45c49a]/45 bg-[#45c49a]/12 text-[#0d9468] dark:text-[#45c49a]"
      : priority === "high"
      ? "border-[#e6bd68]/45 bg-[#e6bd68]/12 text-[#b45309] dark:text-[#e6bd68]"
      : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase",
        styles,
        className
      )}
    >
      {priorityLabel(priority)}
    </span>
  );
}

export function TechBadge({
  technology,
  priority,
  className,
}: {
  technology: string;
  priority?: PriorityLevel;
  className?: string;
}) {
  const isVeryHigh = priority === "very_high";
  const isHigh = priority === "high";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        isVeryHigh
          ? "border-[#78a9ff]/40 bg-[#78a9ff]/12 text-[#1d4ed8] dark:text-[#9cc3ff]"
          : isHigh
          ? "border-[#365b8c]/60 bg-[var(--bg-surface-secondary)] text-[var(--text-primary)]"
          : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]",
        className
      )}
    >
      {technology}
    </span>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: SessionStatus;
  className?: string;
}) {
  const map: Record<SessionStatus, { label: string; cls: string }> = {
    completed: {
      label: "Completed",
      cls: "border-[#45c49a]/45 bg-[#45c49a]/15 text-[#0d9468] dark:text-[#45c49a]",
    },
    in_progress: {
      label: "In Progress",
      cls: "border-[#78a9ff]/45 bg-[#78a9ff]/15 text-[#2563eb] dark:text-[#78a9ff]",
    },
    blocked: {
      label: "Blocked",
      cls: "border-[#f18b8b]/45 bg-[#f18b8b]/15 text-[#dc2626] dark:text-[#f18b8b]",
    },
    pending: {
      label: "Pending",
      cls: "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]",
    },
  };
  const cfg = map[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        cfg.cls,
        className
      )}
    >
      {cfg.label}
    </span>
  );
}
