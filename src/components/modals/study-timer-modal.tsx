"use client";

import React, { useState } from "react";
import { Clock, Pause, Play, RotateCcw, Save, Square } from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function StudyTimerModal() {
  const {
    data,
    metrics,
    timer,
    closeTimer,
    setTimerPreset,
    setTimerLinkedSession,
    setTimerNotes,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    stopAndSaveTimer,
    logStudyTime,
  } = useTracker();

  const [customMinutes, setCustomMinutes] = useState("45");
  const [manualMinutes, setManualMinutes] = useState("60");
  const [manualSource, setManualSource] = useState<"manual" | "cyient_office">(
    "cyient_office"
  );
  const [manualNotes, setManualNotes] = useState("");
  const [savingManual, setSavingManual] = useState(false);

  const mins = Math.floor(timer.secondsLeft / 60);
  const secs = timer.secondsLeft % 60;
  const pct =
    timer.durationMinutes > 0
      ? Math.round(
          ((timer.durationMinutes * 60 - timer.secondsLeft) /
            (timer.durationMinutes * 60)) *
            100
        )
      : 0;

  const activeSessions = data.sessions.filter((s) => !s.archived);

  async function handleManualLog(e: React.FormEvent) {
    e.preventDefault();
    const m = Number(manualMinutes);
    if (!Number.isFinite(m) || m <= 0) return;
    setSavingManual(true);
    try {
      await logStudyTime({
        sessionId: timer.linkedSessionId,
        date: metrics.todayIso,
        durationMinutes: m,
        mode: "manual",
        source: manualSource,
        notes: manualNotes.trim(),
      });
      setManualNotes("");
    } finally {
      setSavingManual(false);
    }
  }

  return (
    <Dialog open={timer.isOpen} onOpenChange={(o) => !o && closeTimer()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#78a9ff]" />
            Study Timer & Manual Time Log
          </DialogTitle>
          <DialogDescription>
            Record focused study sessions or Cyient office learning hours. Stopping
            saves time without auto-completing tasks.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-2">
            {(["25m", "50m", "60m", "90m"] as const).map((preset) => (
              <Button
                key={preset}
                size="sm"
                variant={timer.mode === preset ? "default" : "secondary"}
                onClick={() => setTimerPreset(preset)}
              >
                {preset}
              </Button>
            ))}
            <div className="flex items-center gap-1.5">
              <Input
                type="number"
                min={1}
                max={240}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="w-20 h-8 text-xs"
              />
              <Button
                size="sm"
                variant={timer.mode === "custom" ? "default" : "secondary"}
                onClick={() =>
                  setTimerPreset("custom", Number(customMinutes) || 45)
                }
              >
                Custom
              </Button>
            </div>
          </div>

          {/* Clock display */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-5 text-center">
            <div className="font-mono text-5xl font-bold tracking-tight text-[var(--text-primary)]">
              {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#6498ff] to-[#45c49a] transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Elapsed: {Math.floor(timer.elapsedSeconds / 60)}m{" "}
              {timer.elapsedSeconds % 60}s
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {!timer.isRunning && !timer.isPaused && (
                <Button onClick={startTimer}>
                  <Play className="h-4 w-4" /> Start
                </Button>
              )}
              {timer.isRunning && (
                <Button variant="secondary" onClick={pauseTimer}>
                  <Pause className="h-4 w-4" /> Pause
                </Button>
              )}
              {!timer.isRunning && timer.isPaused && (
                <Button onClick={resumeTimer}>
                  <Play className="h-4 w-4" /> Resume
                </Button>
              )}
              <Button
                variant="success"
                disabled={timer.elapsedSeconds === 0 && timer.secondsLeft > 0}
                onClick={() => void stopAndSaveTimer()}
              >
                <Square className="h-4 w-4" /> Stop & Save Log
              </Button>
              <Button variant="outline" onClick={resetTimer}>
                <RotateCcw className="h-4 w-4" /> Reset
              </Button>
            </div>
          </div>

          {/* Link session & notes */}
          <div className="grid gap-3">
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Associate with scheduled session</span>
              <Select
                value={timer.linkedSessionId ?? ""}
                onChange={(e) =>
                  setTimerLinkedSession(e.target.value || null)
                }
              >
                <option value="">General AI Engineering Study</option>
                {activeSessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    W{s.weekNumber} · {s.date} — {s.title}
                  </option>
                ))}
              </Select>
            </label>
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Session notes</span>
              <Textarea
                rows={2}
                placeholder="Notes for this study block..."
                value={timer.notes}
                onChange={(e) => setTimerNotes(e.target.value)}
              />
            </label>
          </div>

          {/* Manual Cyient / Offline Entry */}
          <form
            onSubmit={handleManualLog}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-secondary)] p-3.5 space-y-2.5"
          >
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Manual / Cyient Internship Learning Time Entry
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Input
                type="number"
                min={5}
                max={480}
                value={manualMinutes}
                onChange={(e) => setManualMinutes(e.target.value)}
                placeholder="Minutes"
              />
              <Select
                value={manualSource}
                onChange={(e) =>
                  setManualSource(
                    e.target.value as "manual" | "cyient_office"
                  )
                }
              >
                <option value="cyient_office">Cyient Office Learning</option>
                <option value="manual">Manual Self-Study</option>
              </Select>
              <Button type="submit" variant="secondary" disabled={savingManual}>
                <Save className="h-3.5 w-3.5" /> Log Time
              </Button>
            </div>
            <Input
              value={manualNotes}
              onChange={(e) => setManualNotes(e.target.value)}
              placeholder="What did you study or practice?"
            />
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
