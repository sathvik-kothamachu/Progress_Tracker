"use client";

import React, { useState } from "react";
import { Clock, Pause, Play, Plus, RotateCcw, Square, Trash2 } from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatMinutesToHours } from "@/lib/utils";

export function TimerView() {
  const {
    data,
    metrics,
    timer,
    setTimerPreset,
    setTimerLinkedSession,
    setTimerNotes,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    stopAndSaveTimer,
    logStudyTime,
    deleteStudyLog,
  } = useTracker();

  const [customMinutes, setCustomMinutes] = useState("45");
  const [manualDate, setManualDate] = useState(metrics.todayIso);
  const [manualMinutes, setManualMinutes] = useState("60");
  const [manualSource, setManualSource] = useState<"cyient_office" | "manual">(
    "cyient_office"
  );
  const [manualSessionId, setManualSessionId] = useState<string>("");
  const [manualNotes, setManualNotes] = useState("");

  const mins = Math.floor(timer.secondsLeft / 60);
  const secs = timer.secondsLeft % 60;
  const activeSessions = data.sessions.filter((s) => !s.archived);
  const sessionMap = new Map(activeSessions.map((s) => [s.id, s]));

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    const dur = Number(manualMinutes);
    if (!Number.isFinite(dur) || dur <= 0) return;
    await logStudyTime({
      sessionId: manualSessionId || null,
      date: manualDate || metrics.todayIso,
      durationMinutes: dur,
      mode: "manual",
      source: manualSource,
      notes: manualNotes.trim(),
    });
    setManualNotes("");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#78a9ff]">
          Focus & Time Tracking
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
          Study Timer & Learning Log
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Track focused study blocks (25m, 50m, 60m, 90m, or custom) and log
          internship learning completed at Cyient. Stopping saves hours without
          auto-completing tasks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Built-in Study Timer */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#78a9ff]" />
              Built-in Study Timer
            </CardTitle>
            <CardDescription>
              Active learning days (≥30 min) count toward your learning streak
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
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
                  Set Custom
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-6 text-center">
              <div className="font-mono text-6xl font-extrabold tracking-tight">
                {String(mins).padStart(2, "0")}:
                {String(secs).padStart(2, "0")}
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Elapsed: {Math.floor(timer.elapsedSeconds / 60)}m{" "}
                {timer.elapsedSeconds % 60}s
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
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
                  <Square className="h-4 w-4" /> Stop & Save Study Time
                </Button>
                <Button variant="outline" onClick={resetTimer}>
                  <RotateCcw className="h-4 w-4" /> Reset
                </Button>
              </div>
            </div>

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
                value={timer.notes}
                onChange={(e) => setTimerNotes(e.target.value)}
                placeholder="What did you focus on during this session?"
              />
            </label>
          </CardContent>
        </Card>

        {/* Manual / Cyient Internship Learning Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#45c49a]" />
              Manual & Cyient Internship Time Entry
            </CardTitle>
            <CardDescription>
              Log AI engineering study or internship practice completed offline
              or at Cyient
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                  <span>Date</span>
                  <Input
                    type="date"
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                  />
                </label>
                <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                  <span>Duration (minutes)</span>
                  <Input
                    type="number"
                    min={1}
                    max={600}
                    value={manualMinutes}
                    onChange={(e) => setManualMinutes(e.target.value)}
                  />
                </label>
              </div>

              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Source</span>
                <Select
                  value={manualSource}
                  onChange={(e) =>
                    setManualSource(
                      e.target.value as "cyient_office" | "manual"
                    )
                  }
                >
                  <option value="cyient_office">
                    Cyient Internship Learning
                  </option>
                  <option value="manual">Manual Self-Study</option>
                </Select>
              </label>

              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Associated Topic / Session</span>
                <Select
                  value={manualSessionId}
                  onChange={(e) => setManualSessionId(e.target.value)}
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
                <span>Notes</span>
                <Textarea
                  rows={3}
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder="Summary of concepts studied or implemented..."
                />
              </label>

              <Button type="submit" className="w-full">
                Save Study Time Entry
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Recorded Study Logs */}
      <Card>
        <CardHeader>
          <CardTitle>
            Recorded Study Sessions ({data.studyLogs.length}) · Total:{" "}
            {formatMinutesToHours(metrics.totalStudyMinutes)}
          </CardTitle>
          <CardDescription>
            Automatically updates weekly hours, monthly hours, and active
            learning streaks
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.studyLogs.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">
              No study logs recorded yet. Start the timer or log Cyient
              internship hours above.
            </p>
          ) : (
            <div className="space-y-2">
              {[...data.studyLogs]
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .map((log) => {
                  const linked = log.sessionId
                    ? sessionMap.get(log.sessionId)
                    : null;
                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-[#78a9ff]">
                            {log.date}
                          </span>
                          <span className="font-bold text-[#45c49a]">
                            {log.durationMinutes} min
                          </span>
                          <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
                            {log.source.replace("_", " ")}
                          </span>
                          {linked && (
                            <span className="font-medium text-[var(--text-primary)] truncate">
                              · {linked.title}
                            </span>
                          )}
                        </div>
                        {log.notes && (
                          <p className="mt-1 text-[var(--text-secondary)]">
                            {log.notes}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteStudyLog(log.id)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                        title="Delete study log"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
