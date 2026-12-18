"use client";

import React, { useState } from "react";
import { AlertTriangle, CalendarClock, Check } from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PriorityBadge, TechBadge } from "@/components/shared/priority-tech-badges";

export function CatchUpModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { metrics, applyCatchUpMoves } = useTracker();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(metrics.catchUpSuggestions.map((s) => s.sessionId))
  );
  const [applying, setApplying] = useState(false);

  const toggle = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  async function handleApprove() {
    const chosen = metrics.catchUpSuggestions.filter((s) =>
      selectedIds.has(s.sessionId)
    );
    if (chosen.length === 0) {
      onOpenChange(false);
      return;
    }
    setApplying(true);
    try {
      await applyCatchUpMoves(
        chosen.map((c) => ({
          sessionId: c.sessionId,
          newDate: c.suggestedDate,
          newWeekNumber: c.suggestedWeekNumber,
        }))
      );
      onOpenChange(false);
    } finally {
      setApplying(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-[#e6bd68]" />
            Catch-Up Mode · Suggested Rescheduling
          </DialogTitle>
          <DialogDescription>
            Missed sessions are never moved automatically. Review and approve
            alternative Monday–Saturday dates below (Sundays remain rest days).
          </DialogDescription>
        </DialogHeader>

        {metrics.catchUpSuggestions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-sm text-[var(--text-secondary)]">
            No missed sessions! You are right on schedule.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-lg border border-[#e6bd68]/30 bg-[#e6bd68]/10 px-3 py-2 text-xs text-[#b45309] dark:text-[#e6bd68]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                {metrics.catchUpSuggestions.length} missed session(s) detected
                before {metrics.todayIso}.
              </span>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2">
              {metrics.catchUpSuggestions.map((s) => {
                const checked = selectedIds.has(s.sessionId);
                return (
                  <label
                    key={s.sessionId}
                    className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3 cursor-pointer hover:border-[var(--border-strong)]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(s.sessionId)}
                      className="mt-1 h-4 w-4 accent-[#45c49a]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">
                          {s.title}
                        </span>
                        <PriorityBadge priority={s.priority} />
                        <TechBadge technology={s.technology} />
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        Original: <span className="font-mono">{s.originalDate}</span>{" "}
                        → Suggested:{" "}
                        <span className="font-mono text-[#45c49a] font-semibold">
                          {s.suggestedDate}
                        </span>{" "}
                        (Week {s.suggestedWeekNumber})
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Keep Original Dates
              </Button>
              <Button onClick={handleApprove} disabled={applying}>
                <Check className="h-4 w-4" />
                Approve Selected Moves ({selectedIds.size})
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
