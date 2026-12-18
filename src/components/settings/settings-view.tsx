"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  Cloud,
  CloudDownload,
  CloudUpload,
  Database,
  FileJson,
  FileSpreadsheet,
  HardDrive,
  RefreshCw,
  RotateCcw,
  Save,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useTracker } from "@/components/providers/tracker-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

function downloadBlob(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCsv(v: unknown): string {
  const s = String(v ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function SettingsView() {
  const {
    data,
    metrics,
    updatePreferences,
    exportJsonBackup,
    importJsonBackup,
    resetProgress,
    cloudSync,
    syncPasskey,
    setSyncPasskey,
    checkCloudSync,
    pushToCloud,
    pullFromCloud,
  } = useTracker();

  const prefs = data.preferences;
  const [targetRole, setTargetRole] = useState(prefs.targetRole);
  const [dailyGoal, setDailyGoal] = useState(String(prefs.dailyGoalMinutes));
  const [weeklyGoal, setWeeklyGoal] = useState(String(prefs.weeklyGoalHours));
  const [activeMin, setActiveMin] = useState(String(prefs.activeDayMinMinutes));
  const [timezone, setTimezone] = useState(prefs.timezone);
  const [themePref, setThemePref] = useState<"dark" | "light">(prefs.theme);
  const [passkeyDraft, setPasskeyDraft] = useState(syncPasskey);
  const importRef = useRef<HTMLInputElement | null>(null);

  async function handleSavePrefs(e: React.FormEvent) {
    e.preventDefault();
    await updatePreferences({
      targetRole: targetRole.trim() || prefs.targetRole,
      dailyGoalMinutes: Math.max(15, Number(dailyGoal) || 90),
      weeklyGoalHours: Math.max(1, Number(weeklyGoal) || 9),
      activeDayMinMinutes: Math.max(5, Number(activeMin) || 30),
      timezone,
      theme: themePref,
    });
    toast.success("Preferences saved to IndexedDB.");
  }

  async function handleExportJson() {
    const payload = await exportJsonBackup();
    downloadBlob(
      `agentic-ai-tracker-backup-${metrics.todayIso}.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
    toast.success("Exported complete JSON backup.");
  }

  function handleExportCsv() {
    const headers = [
      "ID",
      "Official",
      "Week",
      "Date",
      "Title",
      "Technology",
      "Priority",
      "Status",
      "EstimatedMinutes",
      "CompletedSubtopics",
      "TotalSubtopics",
      "CompletedAt",
      "PracticalExercise",
      "Notes",
    ];
    const rows = data.sessions
      .filter((s) => !s.archived)
      .map((s) => {
        const subs = data.subtopics.filter(
          (st) => st.sessionId === s.id && !st.archived
        );
        const doneSubs = subs.filter((st) => st.completed).length;
        return [
          s.id,
          s.isOfficial ? "Yes" : "Custom",
          s.weekNumber,
          s.date,
          s.title,
          s.technology,
          s.priority,
          s.status,
          s.estimatedMinutes,
          doneSubs,
          subs.length,
          s.completedAt ?? "",
          s.practicalExercise,
          s.notes,
        ]
          .map(escapeCsv)
          .join(",");
      });

    downloadBlob(
      `agentic-ai-progress-${metrics.todayIso}.csv`,
      [headers.join(","), ...rows].join("\n"),
      "text/csv;charset=utf-8;"
    );
    toast.success("Exported tasks & progress CSV.");
  }

  async function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      await importJsonBackup(raw);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to import JSON backup."
      );
    } finally {
      e.target.value = "";
    }
  }

  async function handleReset() {
    if (
      window.confirm(
        "Reset all progress, notes, study logs, RAG/Agent evaluations, and custom entries back to the initial 101-session curriculum? This cannot be undone unless you exported a JSON backup."
      )
    ) {
      await resetProgress();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#78a9ff]">
          Preferences & Local Storage
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
          Settings & Backup Management
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Configure study targets, theme, and manage local IndexedDB backups.
        </p>
      </div>

      {/* Explicit Local Storage Notice (Section 2) */}
      <Card className="border-[#e6bd68]/45 bg-[#e6bd68]/8">
        <CardContent className="p-4 flex items-start gap-3">
          <HardDrive className="h-5 w-5 text-[#e6bd68] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-bold text-[var(--text-primary)]">
              Browser-Local Storage Notice (No Login / No Cloud Account)
            </p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              All your curriculum progress, completed sessions, subtopics,
              notes, study timer logs, RAG experiments, agent evaluations, and
              journal entries are stored locally in this browser&apos;s{" "}
              <strong>IndexedDB</strong> on this device via Dexie.js. Clearing
              browser site data or switching browsers/devices will not carry
              data over automatically—please{" "}
              <strong>export a JSON backup regularly</strong>.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Preferences Form */}
      <Card>
        <CardHeader>
          <CardTitle>Study Preferences</CardTitle>
          <CardDescription>
            Default preparation window: Jan 4 – Apr 30, 2027 · Sunday is rest
            day
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSavePrefs} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Target Role</span>
                <Input
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                />
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Timezone</span>
                <Select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York</option>
                  <option value="Europe/London">Europe/London</option>
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Theme</span>
                <Select
                  value={themePref}
                  onChange={(e) =>
                    setThemePref(e.target.value as "dark" | "light")
                  }
                >
                  <option value="dark">Dark Navy (Default)</option>
                  <option value="light">Light</option>
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Daily Study Goal (minutes)</span>
                <Input
                  type="number"
                  min={15}
                  max={240}
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(e.target.value)}
                />
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Weekly Study Goal (hours)</span>
                <Input
                  type="number"
                  min={1}
                  max={40}
                  value={weeklyGoal}
                  onChange={(e) => setWeeklyGoal(e.target.value)}
                />
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Active Streak Threshold (minutes/day)</span>
                <Input
                  type="number"
                  min={5}
                  max={180}
                  value={activeMin}
                  onChange={(e) => setActiveMin(e.target.value)}
                />
              </label>
            </div>
            <Button type="submit">
              <Save className="h-4 w-4" /> Save Preferences
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Supabase PostgreSQL Cloud Sync (Optional · No Login) */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-[#78a9ff]" />
                Supabase Cloud Sync (Optional · Zero Login)
              </CardTitle>
              <CardDescription>
                Sync your IndexedDB tracker across devices via your own Supabase
                PostgreSQL database. No auth or account screen needed.
              </CardDescription>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                cloudSync.status === "synced"
                  ? "border-[#45c49a]/45 bg-[#45c49a]/12 text-[#0d9468] dark:text-[#45c49a]"
                  : cloudSync.status === "locked"
                  ? "border-[#e6bd68]/45 bg-[#e6bd68]/12 text-[#b45309] dark:text-[#e6bd68]"
                  : cloudSync.status === "error"
                  ? "border-[#f18b8b]/45 bg-[#f18b8b]/12 text-[#dc2626] dark:text-[#f18b8b]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]"
              }`}
            >
              {cloudSync.status === "unconfigured"
                ? "Local-Only (Env vars not set)"
                : cloudSync.status === "locked"
                ? "Passkey Required"
                : cloudSync.status === "syncing"
                ? "Syncing..."
                : cloudSync.status === "synced"
                ? "Connected & Synced"
                : cloudSync.status === "ready"
                ? "Connected (Empty Cloud)"
                : cloudSync.status === "error"
                ? "Sync Error"
                : "Checking..."}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {cloudSync.error && (
            <div className="rounded-lg border border-[#f18b8b]/40 bg-[#f18b8b]/10 px-3 py-2 text-xs text-[#dc2626] dark:text-[#f18b8b]">
              {cloudSync.error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Sync Passkey (matches SYNC_PASSKEY in Vercel/.env.local)</span>
              <Input
                type="password"
                value={passkeyDraft}
                onChange={(e) => setPasskeyDraft(e.target.value)}
                placeholder="Leave blank if SYNC_PASSKEY is not set"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  const trimmed = passkeyDraft.trim();
                  setSyncPasskey(trimmed);
                  void checkCloudSync(trimmed);
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Save Passkey & Test
              </Button>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.autoCloudSync !== false}
              onChange={(e) =>
                void updatePreferences({ autoCloudSync: e.target.checked })
              }
              className="accent-[#45c49a] h-4 w-4"
            />
            <span>
              Automatically sync changes to Supabase in the background (when
              configured)
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              type="button"
              variant="secondary"
              disabled={cloudSync.status === "syncing"}
              onClick={() => void pushToCloud({ overridePasskey: passkeyDraft.trim() })}
            >
              <CloudUpload className="h-4 w-4 text-[#78a9ff]" />
              Push Local → Supabase
            </Button>

            <Button
              type="button"
              variant="secondary"
              disabled={cloudSync.status === "syncing"}
              onClick={() => {
                if (
                  window.confirm(
                    "Replace this browser's local IndexedDB data with the snapshot stored in Supabase?"
                  )
                ) {
                  void pullFromCloud({ overridePasskey: passkeyDraft.trim() });
                }
              }}
            >
              <CloudDownload className="h-4 w-4 text-[#45c49a]" />
              Pull Supabase → Local
            </Button>
          </div>

          <p className="text-[11px] text-[var(--text-muted)]">
            {cloudSync.cloudUpdatedAt
              ? `Last cloud snapshot: ${new Date(
                  cloudSync.cloudUpdatedAt
                ).toLocaleString()}`
              : "To enable: run supabase/schema.sql in Supabase SQL Editor and add SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and optional SYNC_PASSKEY to Vercel or .env.local."}
          </p>
        </CardContent>
      </Card>

      {/* Export / Import / Reset */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#45c49a]" />
            Backup, Export & Reset
          </CardTitle>
          <CardDescription>
            Schema version v{prefs.schemaVersion} · {metrics.officialTotalSessions}{" "}
            official sessions · {metrics.totalActiveSubtopics} active subtopics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button variant="secondary" onClick={() => void handleExportJson()}>
              <FileJson className="h-4 w-4 text-[#78a9ff]" />
              Export All Data (JSON)
            </Button>

            <input
              ref={importRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => void handleImportJson(e)}
            />
            <Button
              variant="secondary"
              onClick={() => importRef.current?.click()}
            >
              <Upload className="h-4 w-4 text-[#45c49a]" />
              Import JSON Backup
            </Button>

            <Button variant="secondary" onClick={handleExportCsv}>
              <FileSpreadsheet className="h-4 w-4 text-[#e6bd68]" />
              Export Progress (CSV)
            </Button>
          </div>

          <div className="rounded-xl border border-[#f18b8b]/30 bg-[#f18b8b]/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs">
              <AlertTriangle className="h-4 w-4 text-[#f18b8b] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-[var(--text-primary)]">
                  Danger Zone: Reset All Progress
                </p>
                <p className="text-[var(--text-secondary)]">
                  Clears all completions, notes, logs, and experiments and
                  restores the clean 101-session curriculum.
                </p>
              </div>
            </div>
            <Button
              variant="destructive"
              onClick={() => void handleReset()}
              className="shrink-0"
            >
              <RotateCcw className="h-4 w-4" /> Reset Progress
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
