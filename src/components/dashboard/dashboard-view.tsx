"use client";

import React, { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUp,
  BarChart2,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Cloud,
  Download,
  Flame,
  Lock,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Target,
  Trash2,
  Upload,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { useTracker } from "@/components/providers/tracker-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SessionCard } from "@/components/dashboard/session-card";
import { WeeklyReviewModal } from "@/components/dashboard/weekly-review-modal";
import { CatchUpModal } from "@/components/dashboard/catch-up-modal";
import {
  PriorityBadge,
  TechBadge,
} from "@/components/shared/priority-tech-badges";
import {
  formatReadableDate,
  resolveSessionMonthKey,
  resolveSessionWeekNumber,
} from "@/lib/calculations";
import { cn, formatMinutesToHours } from "@/lib/utils";
import {
  TECHNOLOGY_OPTIONS,
  type PriorityLevel,
} from "@/types/tracker";

const MONTH_TABS: Array<{
  key: "2027-01" | "2027-02" | "2027-03" | "2027-04";
  name: string;
  sub: string;
}> = [
  { key: "2027-01", name: "January", sub: "Python + LLMs + Prompting" },
  { key: "2027-02", name: "February", sub: "LangChain + RAG + Eval" },
  { key: "2027-03", name: "March", sub: "LangGraph + Agents + MCP" },
  { key: "2027-04", name: "April", sub: "Tuning + Safety + Cloud" },
];

type StatusFilter =
  | "all"
  | "pending"
  | "completed"
  | "in_progress"
  | "blocked"
  | "needs_revision";

export function DashboardView() {
  const searchParams = useSearchParams();
  const {
    data,
    metrics,
    theme,
    toggleTheme,
    setQuickAddOpen,
    setCloudModalOpen,
    cloudSync,
    exportJsonBackup,
    importJsonBackup,
    resetProgress,
    toggleCustomTaskComplete,
    deleteCustomTask,
  } = useTracker();

  const [selectedMonth, setSelectedMonth] = useState<
    "2027-01" | "2027-02" | "2027-03" | "2027-04"
  >("2027-01");
  const [selectedWeek, setSelectedWeek] = useState<number | null>(1);
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({
    "2027-01": true,
    "2027-02": true,
    "2027-03": true,
    "2027-04": true,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [techFilter, setTechFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | "all">(
    "all"
  );

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [catchUpOpen, setCatchUpOpen] = useState(false);
  const [focusedSessionId, setFocusedSessionId] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const paramSyncKey = `${searchParams.toString()}:${data.weeks.length}`;
  const [lastParamSyncKey, setLastParamSyncKey] = useState("");
  if (paramSyncKey !== lastParamSyncKey && data.weeks.length > 0) {
    setLastParamSyncKey(paramSyncKey);
    const wParam = searchParams.get("week");
    const sParam = searchParams.get("session");
    if (wParam) {
      const wn = Number(wParam);
      const wk = data.weeks.find((w) => w.weekNumber === wn);
      if (wk) {
        setSelectedMonth(wk.monthKey);
        setSelectedWeek(wn);
      }
    }
    if (sParam) {
      setFocusedSessionId(sParam);
    }
  }

  const activeSessions = useMemo(
    () => data.sessions.filter((s) => !s.archived),
    [data.sessions]
  );

  const activeTopicsBySession = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const t of data.topics) {
      if (t.archived) continue;
      const arr = m.get(t.sessionId) ?? [];
      arr.push(t.title);
      m.set(t.sessionId, arr);
    }
    return m;
  }, [data.topics]);

  const activeSubtopicsBySession = useMemo(() => {
    const m = new Map<
      string,
      Array<{ title: string; understanding: string }>
    >();
    for (const st of data.subtopics) {
      if (st.archived) continue;
      const arr = m.get(st.sessionId) ?? [];
      arr.push({ title: st.title, understanding: st.understanding });
      m.set(st.sessionId, arr);
    }
    return m;
  }, [data.subtopics]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeSessions
      .filter((s) => {
        if (selectedWeek !== null) {
          if (resolveSessionWeekNumber(s, data.weeks) !== selectedWeek) {
            return false;
          }
        } else {
          if (resolveSessionMonthKey(s) !== selectedMonth) {
            return false;
          }
        }

        if (techFilter !== "all" && s.technology !== techFilter) {
          return false;
        }
        if (priorityFilter !== "all" && s.priority !== priorityFilter) {
          return false;
        }

        const subs = activeSubtopicsBySession.get(s.id) ?? [];
        if (statusFilter === "completed" && s.status !== "completed") {
          return false;
        }
        if (statusFilter === "pending" && s.status !== "pending") {
          return false;
        }
        if (statusFilter === "in_progress" && s.status !== "in_progress") {
          return false;
        }
        if (statusFilter === "blocked" && s.status !== "blocked") {
          return false;
        }
        if (statusFilter === "needs_revision") {
          const hasWeak = subs.some(
            (st) =>
              st.understanding === "needs_revision" ||
              st.understanding === "not_understood"
          );
          if (!hasWeak) return false;
        }

        if (q) {
          const topicTitles = activeTopicsBySession.get(s.id) ?? [];
          const subTitles = subs.map((x) => x.title);
          const haystack = [
            s.title,
            s.description,
            s.technology,
            s.practicalExercise,
            s.date,
            s.notes,
            ...topicTitles,
            ...subTitles,
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [
    activeSessions,
    selectedWeek,
    selectedMonth,
    data.weeks,
    techFilter,
    priorityFilter,
    statusFilter,
    searchQuery,
    activeTopicsBySession,
    activeSubtopicsBySession,
  ]);

  const currentMonthStat = metrics.monthStats.find(
    (m) => m.monthKey === selectedMonth
  );
  const currentWeekStat =
    selectedWeek !== null
      ? metrics.weekStats.find((ws) => ws.week.weekNumber === selectedWeek)
      : null;

  const weeklyChartData = useMemo(
    () =>
      metrics.weekStats.map((ws) => ({
        name: `W${ws.week.weekNumber}`,
        pct: ws.completionPct,
        completed: ws.completedSessions,
        total: ws.totalSessions,
      })),
    [metrics.weekStats]
  );

  const monthlyChartData = useMemo(
    () =>
      metrics.monthStats.map((m) => ({
        name: m.shortLabel,
        pct: m.completionPct,
        completed: m.completedSessions,
        total: m.totalSessions,
      })),
    [metrics.monthStats]
  );

  const activeCustomTasks = useMemo(
    () => data.customTasks.filter((c) => !c.archived),
    [data.customTasks]
  );

  async function handleExportJson() {
    const payload = await exportJsonBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agentic-ai-tracker-backup-${metrics.todayIso}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON backup exported.");
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importJsonBackup(text);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Invalid backup JSON file."
      );
    } finally {
      e.target.value = "";
    }
  }

  async function handleReset() {
    if (
      window.confirm(
        "Reset all checked sessions, subtopics, notes, experiments, and study logs? Export a JSON backup first if you want to keep your progress."
      )
    ) {
      await resetProgress();
    }
  }

  return (
    <div className="space-y-5">
      {/* Header matching HTML demo & Screenshot 3 */}
      <header className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#2563eb] dark:text-[#78a9ff]">
            <span>Personal Learning Dashboard</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#45c49a]" />
          </div>
          <h1 className="mt-1.5 text-2xl sm:text-4xl font-extrabold tracking-tight text-[var(--text-primary)] uppercase">
            Agentic AI Learning Tracker
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
            Your four-month journey to becoming an Applied AI Engineer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--text-primary)]">
            <Calendar className="h-3.5 w-3.5 text-[#78a9ff]" />
            <span className="font-semibold tracking-wide">
              JAN 4 – APR 30, 2027 | 6 DAYS/WEEK
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)]">
            <span>Today:</span>
            <span className="font-medium text-[var(--text-primary)]">
              {formatReadableDate(metrics.todayIso, data.preferences.timezone)}
            </span>
          </div>

          {cloudSync.configured && (
            <button
              type="button"
              onClick={() => setCloudModalOpen(true)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                cloudSync.status === "locked"
                  ? "border-[#e6bd68]/50 bg-[#e6bd68]/15 text-[#b45309] dark:text-[#e6bd68]"
                  : cloudSync.status === "synced"
                  ? "border-[#45c49a]/40 bg-[#45c49a]/12 text-[#0d9468] dark:text-[#45c49a]"
                  : cloudSync.status === "error"
                  ? "border-[#f18b8b]/45 bg-[#f18b8b]/12 text-[#dc2626] dark:text-[#f18b8b]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              )}
              title="Supabase Cloud Sync Status"
            >
              {cloudSync.status === "locked" ? (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>Unlock Cloud Sync</span>
                </>
              ) : (
                <>
                  <Cloud className="h-3.5 w-3.5" />
                  <span>
                    {cloudSync.status === "syncing"
                      ? "Syncing..."
                      : cloudSync.status === "synced"
                      ? "Cloud Synced"
                      : cloudSync.status === "error"
                      ? "Sync Error"
                      : "Cloud Ready"}
                  </span>
                </>
              )}
            </button>
          )}

          {metrics.missedSessions.length > 0 && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setCatchUpOpen(true)}
              className="border-[#e6bd68]/40 text-[#b45309] dark:text-[#e6bd68]"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              Catch-Up ({metrics.missedSessions.length})
            </Button>
          )}

          <button
            type="button"
            onClick={() => void toggleTheme()}
            aria-label="Toggle light or dark mode"
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Four Main Statistic Cards (Section 5) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[var(--text-muted)]">
              Overall Completion
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#78a9ff]/30 bg-[#78a9ff]/10 text-[#78a9ff]">
              <Target className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <strong className="text-3xl font-extrabold font-mono text-[var(--text-primary)]">
              {metrics.overallCompletionPct}%
            </strong>
            <span className="text-xs text-[var(--text-muted)]">
              {metrics.officialCompletedSessions} /{" "}
              {metrics.officialTotalSessions} sessions
            </span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6498ff] to-[#45c49a] transition-all duration-300"
              style={{ width: `${metrics.overallCompletionPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            Subtopics: {metrics.completedSubtopics} /{" "}
            {metrics.totalActiveSubtopics} ({metrics.subtopicCompletionPct}%)
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[var(--text-muted)]">
              Study Sessions Completed
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#45c49a]/35 bg-[#45c49a]/10 text-[#45c49a]">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <strong className="text-3xl font-extrabold font-mono text-[var(--text-primary)]">
              {metrics.officialCompletedSessions}
            </strong>
            <span className="text-xs text-[var(--text-muted)]">
              of {metrics.officialTotalSessions} official curriculum
            </span>
          </div>
          <p className="mt-4 text-[11px] text-[var(--text-secondary)]">
            Logged study time:{" "}
            <span className="font-mono font-semibold text-[var(--text-primary)]">
              {metrics.totalStudyHours}h
            </span>{" "}
            ({formatMinutesToHours(metrics.totalStudyMinutes)})
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[var(--text-muted)]">
              Current Learning Streak
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e6bd68]/35 bg-[#e6bd68]/10 text-[#e6bd68]">
              <Flame className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <strong className="text-3xl font-extrabold font-mono text-[var(--text-primary)]">
              {metrics.streak.currentStreak}d
            </strong>
            <span className="text-xs text-[var(--text-muted)]">
              longest {metrics.streak.longestStreak}d
            </span>
          </div>
          <p className="mt-4 text-[11px] text-[var(--text-secondary)]">
            {metrics.streak.totalActiveDays} active learning day(s) (≥30m
            logged)
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-[var(--text-muted)]">
              Days Remaining
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#78a9ff]/30 bg-[#78a9ff]/10 text-[#78a9ff]">
              <Calendar className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <strong className="text-3xl font-extrabold font-mono text-[var(--text-primary)]">
              {metrics.daysRemaining}
            </strong>
            <span className="text-xs text-[var(--text-muted)]">
              through Apr 30, 2027
            </span>
          </div>
          <p className="mt-4 text-[11px] text-[var(--text-secondary)]">
            Sunday = rest day · {metrics.officialPendingSessions} sessions
            remaining
          </p>
        </div>
      </section>

      {/* Main Two-Column Layout (HTML reference + Screenshot 2 & 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Navigation Sidebar */}
        <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:sticky lg:top-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-[var(--text-muted)]">
                Navigate
              </p>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Learning months
              </h2>
            </div>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-mono text-[#78a9ff]">
              2027
            </span>
          </div>

          <div className="space-y-1.5">
            {MONTH_TABS.map((m) => {
              const stat = metrics.monthStats.find(
                (ms) => ms.monthKey === m.key
              );
              const isActive = selectedMonth === m.key;
              const isExpanded = expandedMonths[m.key] ?? true;
              const monthWeeks = metrics.weekStats.filter(
                (ws) => ws.week.monthKey === m.key
              );

              return (
                <div key={m.key} className="space-y-1">
                  <div
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-3 py-2 transition-colors",
                      isActive
                        ? "border-[#365b8c] bg-[#1c3354] text-[#edf3fb]"
                        : "border-transparent hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)]"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMonth(m.key);
                        setSelectedWeek(null);
                      }}
                      className="flex-1 text-left cursor-pointer min-w-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{m.name}</span>
                        <span
                          className={cn(
                            "text-xs font-mono",
                            isActive
                              ? "text-[#9cc3ff]"
                              : "text-[var(--text-muted)]"
                          )}
                        >
                          {stat?.completionPct ?? 0}%
                        </span>
                      </div>
                      <p
                        className={cn(
                          "text-[11px] truncate",
                          isActive
                            ? "text-[#c6d6ec]"
                            : "text-[var(--text-muted)]"
                        )}
                      >
                        {m.sub} · {stat?.completedSessions ?? 0}/
                        {stat?.totalSessions ?? 0}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMonths((prev) => ({
                          ...prev,
                          [m.key]: !isExpanded,
                        }))
                      }
                      aria-label={`Toggle ${m.name} weeks`}
                      className="ml-1 p-1 rounded-md opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Expandable Weekly Navigation */}
                  {isExpanded && (
                    <div className="pl-2 space-y-1">
                      {monthWeeks.map((ws) => {
                        const wkActive = selectedWeek === ws.week.weekNumber;
                        return (
                          <button
                            key={ws.week.id}
                            type="button"
                            onClick={() => {
                              setSelectedMonth(m.key);
                              setSelectedWeek(ws.week.weekNumber);
                            }}
                            className={cn(
                              "w-full text-left rounded-xl border px-2.5 py-2 transition-colors cursor-pointer",
                              wkActive
                                ? "border-[#365b8c] bg-[var(--bg-surface-secondary)]"
                                : "border-transparent hover:bg-[var(--bg-surface-hover)]"
                            )}
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[var(--text-primary)]">
                                Week {ws.week.weekNumber}
                              </span>
                              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                                {ws.completionPct}%
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)] truncate">
                              {ws.week.title}
                            </p>
                            <div className="mt-1 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                              <span>{ws.week.rangeLabel}</span>
                              <span>
                                {ws.completedSessions}/{ws.totalSessions}
                              </span>
                            </div>
                            <div className="mt-1.5 h-1 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                              <div
                                className="h-full bg-[#45c49a] transition-all duration-300"
                                style={{ width: `${ws.completionPct}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Sidebar Actions (Screenshot 2 + Section 5) */}
          <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setQuickAddOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" /> Add session
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }
              >
                <ArrowUp className="h-3.5 w-3.5" /> Top
              </Button>
            </div>

            <Button
              size="sm"
              variant="outline"
              className="w-full justify-start"
              onClick={() => void handleExportJson()}
            >
              <Download className="h-3.5 w-3.5 text-[#78a9ff]" />
              Export Progress
            </Button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => void handleImportFile(e)}
            />
            <Button
              size="sm"
              variant="outline"
              className="w-full justify-start"
              onClick={() => importInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5 text-[#45c49a]" />
              Import Backup
            </Button>

            <Button
              size="sm"
              variant="destructive"
              className="w-full justify-start"
              onClick={() => void handleReset()}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Progress
            </Button>

            <p className="text-[11px] leading-relaxed text-[var(--text-muted)] pt-1">
              Local-first: your progress stays in this browser on this device.
              Export a backup regularly before clearing site data.
            </p>
          </div>
        </aside>

        {/* Right Main Content Area */}
        <div className="space-y-4 min-w-0">
          {/* Toolbar */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-widest uppercase text-[var(--text-muted)]">
                Current View
              </p>
              <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
                {currentMonthStat?.label.replace(" 2027", "") ?? "January"} /{" "}
                {selectedWeek !== null
                  ? `Week ${selectedWeek}`
                  : "All Weeks"}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial min-w-[210px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sessions, topics..."
                  className="pl-8"
                />
              </div>

              <Select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as StatusFilter)
                }
                className="w-auto min-w-[140px]"
              >
                <option value="all">All sessions</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="blocked">Blocked</option>
                <option value="needs_revision">Needs Revision</option>
              </Select>

              <Select
                aria-label="Filter by technology"
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="w-auto min-w-[170px]"
              >
                <option value="all">All technologies</option>
                {TECHNOLOGY_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>

              <Select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) =>
                  setPriorityFilter(
                    e.target.value as PriorityLevel | "all"
                  )
                }
                className="w-auto min-w-[130px]"
              >
                <option value="all">All priorities</option>
                <option value="very_high">Very High</option>
                <option value="high">High</option>
                <option value="supporting">Supporting</option>
              </Select>
            </div>
          </div>

          {/* Selected Week / Month Summary Card */}
          {currentWeekStat ? (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#78a9ff]/35 bg-[#78a9ff]/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-[#2563eb] dark:text-[#78a9ff]">
                      Week {currentWeekStat.week.weekNumber}
                    </span>
                    <span className="text-xs font-mono text-[var(--text-secondary)]">
                      {currentWeekStat.week.rangeLabel}
                    </span>
                    <PriorityBadge priority={currentWeekStat.week.priority} />
                    <TechBadge
                      technology={currentWeekStat.week.focusTechnology}
                      priority={currentWeekStat.week.priority}
                    />
                  </div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">
                    {currentWeekStat.week.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {currentWeekStat.completedSessions} of{" "}
                    {currentWeekStat.totalSessions} scheduled sessions complete ·{" "}
                    {currentWeekStat.completedSubtopics} of{" "}
                    {currentWeekStat.totalSubtopics} subtopics checked ·{" "}
                    {currentWeekStat.studyHours}h /{" "}
                    {currentWeekStat.targetHours}h target studied
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setReviewModalOpen(true)}
                  >
                    <ClipboardCheck className="h-3.5 w-3.5 text-[#45c49a]" />
                    Weekly Review
                  </Button>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold font-mono text-[#0d9468] dark:text-[#45c49a]">
                      {currentWeekStat.completionPct}%
                    </div>
                    <div className="text-[10px] tracking-wider uppercase text-[var(--text-muted)]">
                      Weekly Completion
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6498ff] to-[#45c49a] transition-all duration-300"
                  style={{ width: `${currentWeekStat.completionPct}%` }}
                />
              </div>
            </section>
          ) : (
            currentMonthStat && (
              <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-[#78a9ff]/35 bg-[#78a9ff]/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase text-[#78a9ff]">
                        Monthly View
                      </span>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {currentMonthStat.subtitle}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold">
                      {currentMonthStat.label}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {currentMonthStat.completedSessions} of{" "}
                      {currentMonthStat.totalSessions} sessions complete ·{" "}
                      {currentMonthStat.studyHours}h studied · Best week:{" "}
                      {currentMonthStat.bestWeek
                        ? `W${currentMonthStat.bestWeek.weekNumber} (${currentMonthStat.bestWeek.completionPct}%)`
                        : "—"}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-extrabold font-mono text-[#0d9468] dark:text-[#45c49a]">
                      {currentMonthStat.completionPct}%
                    </div>
                    <div className="text-[10px] tracking-wider uppercase text-[var(--text-muted)]">
                      Monthly Completion
                    </div>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6498ff] to-[#45c49a] transition-all duration-300"
                    style={{ width: `${currentMonthStat.completionPct}%` }}
                  />
                </div>
              </section>
            )
          )}

          {/* Study Progress Charts (Weekly + Monthly side by side, matching Screenshot 2) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Weekly completion
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Official sessions · live from your checklist
                  </p>
                </div>
                <BarChart2 className="h-4 w-4 text-[var(--text-muted)]" />
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={weeklyChartData}
                    margin={{ top: 8, right: 6, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(154,171,193,0.14)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10, fill: "#9aabc1" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fontSize: 10, fill: "#9aabc1" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0e1929",
                        border: "1px solid #26364e",
                        borderRadius: "10px",
                        fontSize: "12px",
                        color: "#edf3fb",
                      }}
                      formatter={(value) => [`${value}%`, "Completed"]}
                    />
                    <Bar dataKey="pct" fill="#45c49a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Monthly completion
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Progress by calendar month
                  </p>
                </div>
                <BarChart2 className="h-4 w-4 text-[var(--text-muted)]" />
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthlyChartData}
                    margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(154,171,193,0.14)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "#9aabc1" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fontSize: 10, fill: "#9aabc1" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0e1929",
                        border: "1px solid #26364e",
                        borderRadius: "10px",
                        fontSize: "12px",
                        color: "#edf3fb",
                      }}
                      formatter={(value) => [`${value}%`, "Completed"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="pct"
                      stroke="#45c49a"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#45c49a", strokeWidth: 0 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Daily Learning Session Cards */}
          <section className="space-y-3">
            {filteredSessions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
                <AlertTriangle className="mx-auto h-6 w-6 text-[var(--text-muted)]" />
                <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                  No matching study sessions
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Try clearing your search query or switching status/technology
                  filters.
                </p>
              </div>
            ) : (
              filteredSessions.map((session) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  <SessionCard
                    session={session}
                    defaultExpanded={focusedSessionId === session.id}
                  />
                </motion.div>
              ))
            )}
          </section>

          {/* Custom Tasks Tracked Separately (Section 22) */}
          {activeCustomTasks.length > 0 && (
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Custom Tasks ({metrics.customTasksCompleted}/
                    {metrics.customTasksTotal})
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Tracked separately from the 101 official curriculum sessions.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setQuickAddOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5" /> Add Task
                </Button>
              </div>

              <div className="space-y-2">
                {activeCustomTasks.map((ct) => {
                  const done = ct.status === "completed";
                  return (
                    <div
                      key={ct.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => void toggleCustomTaskComplete(ct.id)}
                          className="h-4 w-4 accent-[#45c49a] cursor-pointer"
                        />
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "text-sm font-medium truncate",
                              done && "line-through text-[var(--text-muted)]"
                            )}
                          >
                            {ct.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-[var(--text-secondary)]">
                            <TechBadge
                              technology={ct.technology}
                              priority={ct.priority}
                            />
                            <PriorityBadge priority={ct.priority} />
                            {ct.plannedDate && (
                              <span className="font-mono">{ct.plannedDate}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteCustomTask(ct.id)}
                        className="p-1.5 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                        title="Delete custom task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {selectedWeek !== null && (
        <WeeklyReviewModal
          open={reviewModalOpen}
          onOpenChange={setReviewModalOpen}
          weekNumber={selectedWeek}
        />
      )}

      <CatchUpModal open={catchUpOpen} onOpenChange={setCatchUpOpen} />
    </div>
  );
}
