"use client";

import React, { useState } from "react";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { WeeklyReview } from "@/types/tracker";

function WeeklyReviewForm({
  weekNumber,
  existing,
  onClose,
}: {
  weekNumber: number;
  existing: WeeklyReview | undefined;
  onClose: () => void;
}) {
  const { saveWeeklyReview } = useTracker();

  const [whatLearned, setWhatLearned] = useState(existing?.whatLearned ?? "");
  const [whatImplemented, setWhatImplemented] = useState(
    existing?.whatImplemented ?? ""
  );
  const [conceptsUnderstood, setConceptsUnderstood] = useState(
    existing?.conceptsUnderstood ?? ""
  );
  const [difficultConcepts, setDifficultConcepts] = useState(
    existing?.difficultConcepts ?? ""
  );
  const [whatToRevise, setWhatToRevise] = useState(
    existing?.whatToRevise ?? ""
  );
  const [nextWeekGoal, setNextWeekGoal] = useState(
    existing?.nextWeekGoal ?? ""
  );
  const [savedNotice, setSavedNotice] = useState(false);

  async function persist() {
    await saveWeeklyReview(weekNumber, {
      whatLearned,
      whatImplemented,
      conceptsUnderstood,
      difficultConcepts,
      whatToRevise,
      nextWeekGoal,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  }

  return (
    <div className="space-y-3">
      <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
        <span>1. What did I learn?</span>
        <Textarea
          rows={2}
          value={whatLearned}
          onChange={(e) => setWhatLearned(e.target.value)}
          onBlur={() => void persist()}
        />
      </label>
      <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
        <span>2. What did I implement?</span>
        <Textarea
          rows={2}
          value={whatImplemented}
          onChange={(e) => setWhatImplemented(e.target.value)}
          onBlur={() => void persist()}
        />
      </label>
      <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
        <span>3. What concepts do I understand well?</span>
        <Textarea
          rows={2}
          value={conceptsUnderstood}
          onChange={(e) => setConceptsUnderstood(e.target.value)}
          onBlur={() => void persist()}
        />
      </label>
      <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
        <span>4. What concepts are still difficult?</span>
        <Textarea
          rows={2}
          value={difficultConcepts}
          onChange={(e) => setDifficultConcepts(e.target.value)}
          onBlur={() => void persist()}
        />
      </label>
      <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
        <span>5. What should I revise?</span>
        <Textarea
          rows={2}
          value={whatToRevise}
          onChange={(e) => setWhatToRevise(e.target.value)}
          onBlur={() => void persist()}
        />
      </label>
      <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
        <span>6. What is my goal for next week?</span>
        <Textarea
          rows={2}
          value={nextWeekGoal}
          onChange={(e) => setNextWeekGoal(e.target.value)}
          onBlur={() => void persist()}
        />
      </label>

      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-[#45c49a] flex items-center gap-1">
          {savedNotice && (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved automatically
            </>
          )}
        </span>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={async () => {
              await persist();
              onClose();
            }}
          >
            Save & Close
          </Button>
        </div>
      </div>
    </div>
  );
}

export function WeeklyReviewModal({
  open,
  onOpenChange,
  weekNumber,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  weekNumber: number;
}) {
  const { data } = useTracker();
  const existing = data.weeklyReviews.find(
    (r) => r.weekNumber === weekNumber
  );
  const week = data.weeks.find((w) => w.weekNumber === weekNumber);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-[#45c49a]" />
            Week {weekNumber} Review · {week?.title ?? ""}
          </DialogTitle>
          <DialogDescription>
            {week?.rangeLabel} · All answers save automatically to IndexedDB.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <WeeklyReviewForm
            key={`${weekNumber}-${existing?.updatedAt ?? "new"}`}
            weekNumber={weekNumber}
            existing={existing}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
