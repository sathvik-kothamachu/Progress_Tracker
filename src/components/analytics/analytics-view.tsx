"use client";

import React, { useMemo, useState } from "react";
import { addDays, format, parseISO } from "date-fns";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Lock, Trophy } from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { PriorityBadge } from "@/components/shared/priority-tech-badges";
import { safePercent } from "@/lib/calculations";
import { TECHNOLOGY_OPTIONS } from "@/types/tracker";
import { cn } from "@/lib/utils";

const TOOLTIP_STYLE = {
  backgroundColor: "#0e1929",
  border: "1px solid #26364e",
  borderRadius: "10px",
  fontSize: "12px",
  color: "#edf3fb",
};

export function AnalyticsView() {
  const { data, metrics } = useTracker();
  const [techFilter, setTechFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<string>("2027-01-04");
  const [dateTo, setDateTo] = useState<string>("2027-04-30");

  const filteredSessions = useMemo(
    () =>
      data.sessions.filter(
        (s) =>
          !s.archived &&
          (techFilter === "all" || s.technology === techFilter) &&
          s.date >= dateFrom &&
          s.date <= dateTo
      ),
    [data.sessions, techFilter, dateFrom, dateTo]
  );

  const filteredSessionIds = useMemo(
    () => new Set(filteredSessions.map((s) => s.id)),
    [filteredSessions]
  );

  const filteredSubtopics = useMemo(
    () =>
      data.subtopics.filter(
        (st) => !st.archived && filteredSessionIds.has(st.sessionId)
      ),
    [data.subtopics, filteredSessionIds]
  );

  const filteredStudyLogs = useMemo(
    () =>
      data.studyLogs.filter((l) => {
        const inDate = l.date >= dateFrom && l.date <= dateTo;
        if (!inDate) return false;
        if (techFilter === "all") return true;
        return l.sessionId ? filteredSessionIds.has(l.sessionId) : false;
      }),
    [data.studyLogs, dateFrom, dateTo, techFilter, filteredSessionIds]
  );

  // 1. Overall completion progress
  const overallCounts = useMemo(() => {
    const official = filteredSessions.filter((s) => s.isOfficial);
    const done = official.filter((s) => s.status === "completed").length;
    const total = official.length;
    return {
      done,
      pending: Math.max(0, total - done),
      pct: safePercent(done, total),
      total,
    };
  }, [filteredSessions]);

  const overallPieData = [
    { name: "Completed", value: overallCounts.done, color: "#45c49a" },
    { name: "Remaining", value: overallCounts.pending, color: "#26364e" },
  ];

  // 2. Weekly progress bar chart
  const weeklyBarData = useMemo(
    () =>
      metrics.weekStats.map((ws) => {
        const weekSess = filteredSessions.filter(
          (s) => s.weekNumber === ws.week.weekNumber
        );
        const done = weekSess.filter((s) => s.status === "completed").length;
        return {
          name: `W${ws.week.weekNumber}`,
          completed: done,
          pending: Math.max(0, weekSess.length - done),
          pct: safePercent(done, weekSess.length),
        };
      }),
    [metrics.weekStats, filteredSessions]
  );

  // 3. Monthly progress line chart
  const monthlyLineData = useMemo(
    () =>
      metrics.monthStats.map((m) => {
        const mSess = filteredSessions.filter((s) =>
          s.date.startsWith(m.monthKey)
        );
        const done = mSess.filter((s) => s.status === "completed").length;
        return {
          month: m.shortLabel,
          completion: safePercent(done, mSess.length),
          hours: m.studyHours,
        };
      }),
    [metrics.monthStats, filteredSessions]
  );

  // 4. Study hours trend & 8. Planned vs actual study hours
  const plannedVsActualData = useMemo(
    () =>
      metrics.weekStats.map((ws) => {
        const weekSess = filteredSessions.filter(
          (s) => s.weekNumber === ws.week.weekNumber
        );
        const plannedHours =
          Math.round(
            (weekSess.reduce((sum, s) => sum + s.estimatedMinutes, 0) / 60) * 10
          ) / 10;
        const actualMins = filteredStudyLogs
          .filter(
            (l) =>
              (l.sessionId &&
                weekSess.some((s) => s.id === l.sessionId)) ||
              (!l.sessionId &&
                l.date >= ws.week.startDate &&
                l.date <= ws.week.endDate)
          )
          .reduce((sum, l) => sum + l.durationMinutes, 0);
        return {
          name: `W${ws.week.weekNumber}`,
          plannedHours,
          actualHours: Math.round((actualMins / 60) * 10) / 10,
        };
      }),
    [metrics.weekStats, filteredSessions, filteredStudyLogs]
  );

  // 5. Technology-wise completion chart
  const techBarData = useMemo(
    () =>
      metrics.technologyStats
        .filter((ts) => techFilter === "all" || ts.technology === techFilter)
        .map((ts) => ({
          technology: ts.technology,
          pct: ts.completionPct,
          completed: ts.completedSessions,
          total: ts.totalSessions,
        })),
    [metrics.technologyStats, techFilter]
  );

  // 6. Task status donut chart
  const statusDonutData = useMemo(() => {
    const counts = {
      Completed: filteredSessions.filter((s) => s.status === "completed").length,
      "In Progress": filteredSessions.filter((s) => s.status === "in_progress")
        .length,
      Pending: filteredSessions.filter((s) => s.status === "pending").length,
      Blocked: filteredSessions.filter((s) => s.status === "blocked").length,
    };
    return [
      { name: "Completed", value: counts.Completed, color: "#45c49a" },
      { name: "In Progress", value: counts["In Progress"], color: "#78a9ff" },
      { name: "Pending", value: counts.Pending, color: "#3b4f6e" },
      { name: "Blocked", value: counts.Blocked, color: "#f18b8b" },
    ];
  }, [filteredSessions]);

  // 7. Daily activity heatmap (Jan 4 – Apr 30, 2027)
  const heatmapDays = useMemo(() => {
    const minutesByDate = new Map<string, number>();
    for (const log of filteredStudyLogs) {
      minutesByDate.set(
        log.date,
        (minutesByDate.get(log.date) ?? 0) + log.durationMinutes
      );
    }
    const start = parseISO("2027-01-04");
    const end = parseISO("2027-04-30");
    const cells: Array<{ date: string; minutes: number; isSunday: boolean }> =
      [];
    let cursor = start;
    while (cursor <= end) {
      const iso = format(cursor, "yyyy-MM-dd");
      cells.push({
        date: iso,
        minutes: minutesByDate.get(iso) ?? 0,
        isSunday: cursor.getDay() === 0,
      });
      cursor = addDays(cursor, 1);
    }
    return cells;
  }, [filteredStudyLogs]);

  // 9. Subtopic completion chart (by week)
  const subtopicWeeklyData = useMemo(
    () =>
      metrics.weekStats.map((ws) => {
        const wSessIds = new Set(
          filteredSessions
            .filter((s) => s.weekNumber === ws.week.weekNumber)
            .map((s) => s.id)
        );
        const subs = filteredSubtopics.filter((st) => wSessIds.has(st.sessionId));
        const done = subs.filter((st) => st.completed).length;
        return {
          name: `W${ws.week.weekNumber}`,
          completed: done,
          remaining: Math.max(0, subs.length - done),
          pct: safePercent(done, subs.length),
        };
      }),
    [metrics.weekStats, filteredSessions, filteredSubtopics]
  );

  // 10. RAG evaluation experiment comparison
  const ragComparisonData = useMemo(
    () =>
      data.ragExperiments
        .slice(0, 8)
        .reverse()
        .map((e) => ({
          name: e.name,
          faithfulness: Math.round(e.faithfulness * 100),
          relevancy: Math.round(e.answerRelevancy * 100),
          precision: Math.round(e.contextPrecision * 100),
          recall: Math.round(e.contextRecall * 100),
        })),
    [data.ragExperiments]
  );

  // 11. Agent evaluation pass-rate chart
  const agentEvalChartData = useMemo(
    () =>
      data.agentEvalCases
        .slice(0, 12)
        .reverse()
        .map((c, idx) => ({
          name: c.testCase.slice(0, 18) || `Case ${idx + 1}`,
          score: c.evaluationScore,
          toolAcc: c.toolSelectionAccuracy,
          passed: c.passed ? 100 : 0,
        })),
    [data.agentEvalCases]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#78a9ff]">
            Analytics & Metrics
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Progress Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Every visualization is derived directly from your recorded sessions,
            subtopics, study logs, and evaluation runs.
          </p>
        </div>

        {/* Date & Technology Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            aria-label="Start date filter"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-36 text-xs"
          />
          <span className="text-xs text-[var(--text-muted)]">to</span>
          <Input
            type="date"
            aria-label="End date filter"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-36 text-xs"
          />
          <Select
            aria-label="Filter analytics by technology"
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value)}
            className="w-auto min-w-[180px] text-xs"
          >
            <option value="all">All technologies</option>
            {TECHNOLOGY_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Row 1: Overall Completion (1) + Task Status Donut (6) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>1. Overall Completion Progress</CardTitle>
            <CardDescription>
              {overallCounts.done} of {overallCounts.total} official sessions
              completed ({overallCounts.pct}%)
            </CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={overallPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {overallPieData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>6. Task Status Distribution</CardTitle>
            <CardDescription>
              Breakdown across Completed, In Progress, Pending, and Blocked
            </CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDonutData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {statusDonutData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Weekly Bar (2) + Monthly Line (3) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>2. Weekly Progress (Weeks 1–17)</CardTitle>
            <CardDescription>
              Completion percentage per week
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyBarData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(154,171,193,0.14)"
                  vertical={false}
                />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9aabc1" }} />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: "#9aabc1" }}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v) => [`${v}%`, "Completion"]}
                />
                <Legend />
                <Bar
                  dataKey="pct"
                  name="Completion %"
                  fill="#45c49a"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>3. Monthly Progress Trend</CardTitle>
            <CardDescription>
              January – April 2027 completion & study hours
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyLineData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(154,171,193,0.14)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#9aabc1" }}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: "#9aabc1" }}
                />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="completion"
                  name="Completion %"
                  stroke="#78a9ff"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Study Hours Trend (4) & Planned vs Actual (8) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>4. Study Hours Trend (Weekly)</CardTitle>
            <CardDescription>
              Actual study hours logged per week
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={plannedVsActualData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(154,171,193,0.14)"
                  vertical={false}
                />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9aabc1" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9aabc1" }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="actualHours"
                  name="Actual Hours"
                  stroke="#45c49a"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>8. Planned vs Actual Study Hours</CardTitle>
            <CardDescription>
              Scheduled session hours compared to recorded timer/manual hours
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={plannedVsActualData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(154,171,193,0.14)"
                  vertical={false}
                />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9aabc1" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9aabc1" }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />
                <Bar
                  dataKey="plannedHours"
                  name="Planned (h)"
                  fill="#365b8c"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="actualHours"
                  name="Actual (h)"
                  fill="#78a9ff"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Technology-wise Completion (5) + Subtopic Completion (9) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>5. Technology-wise Completion (Priority Ordered)</CardTitle>
            <CardDescription>
              Very High priority specializations appear first
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={techBarData}
                layout="vertical"
                margin={{ left: 30, right: 16 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(154,171,193,0.14)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 10, fill: "#9aabc1" }}
                />
                <YAxis
                  type="category"
                  dataKey="technology"
                  width={155}
                  tick={{ fontSize: 10, fill: "#9aabc1" }}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(v) => [`${v}%`, "Completion"]}
                />
                <Bar dataKey="pct" name="Completion %" fill="#78a9ff" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>9. Subtopic Completion by Week</CardTitle>
            <CardDescription>
              Tracked separately from session completion (never double-counted)
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subtopicWeeklyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(154,171,193,0.14)"
                  vertical={false}
                />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9aabc1" }} />
                <YAxis tick={{ fontSize: 11, fill: "#9aabc1" }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />
                <Bar
                  dataKey="completed"
                  stackId="sub"
                  name="Completed Subtopics"
                  fill="#45c49a"
                />
                <Bar
                  dataKey="remaining"
                  stackId="sub"
                  name="Remaining Subtopics"
                  fill="#26364e"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Row 5: 7. Daily Activity Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>7. Daily Activity Heatmap (Jan 4 – Apr 30, 2027)</CardTitle>
          <CardDescription>
            Intensity reflects recorded study minutes per day (Sundays are rest
            days)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1.5">
            {heatmapDays.map((d) => {
              const bg =
                d.minutes >= 90
                  ? "bg-[#45c49a]"
                  : d.minutes >= 45
                  ? "bg-[#45c49a]/65"
                  : d.minutes >= 15
                  ? "bg-[#78a9ff]/50"
                  : d.isSunday
                  ? "bg-transparent border-dashed border-[var(--border-subtle)]"
                  : "bg-[var(--bg-surface-elevated)]";
              return (
                <div
                  key={d.date}
                  title={`${d.date}${d.isSunday ? " (Sunday rest)" : ""}: ${d.minutes} min`}
                  className={cn(
                    "h-4 w-4 rounded-sm border border-[var(--border-subtle)]",
                    bg
                  )}
                />
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[var(--text-muted)]">
            <span>0m</span>
            <span className="inline-flex items-center gap-1">
              <i className="h-3 w-3 rounded-sm bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] inline-block" />{" "}
              Inactive
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="h-3 w-3 rounded-sm bg-[#78a9ff]/50 inline-block" />{" "}
              15–44m
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="h-3 w-3 rounded-sm bg-[#45c49a]/65 inline-block" />{" "}
              45–89m
            </span>
            <span className="inline-flex items-center gap-1">
              <i className="h-3 w-3 rounded-sm bg-[#45c49a] inline-block" />{" "}
              90m+
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Row 6: 10. RAG Evaluation Comparison + 11. Agent Eval Pass-Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>10. RAG Evaluation Experiment Comparison</CardTitle>
            <CardDescription>
              Faithfulness, Relevancy, Context Precision & Recall (%)
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            {ragComparisonData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                No RAG experiments recorded yet. Add one in RAG & Agent Eval.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ragComparisonData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(154,171,193,0.14)"
                    vertical={false}
                  />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9aabc1" }} />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 10, fill: "#9aabc1" }}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                  <Bar dataKey="faithfulness" name="Faithfulness" fill="#45c49a" />
                  <Bar dataKey="relevancy" name="Relevancy" fill="#78a9ff" />
                  <Bar dataKey="precision" name="Ctx Precision" fill="#e6bd68" />
                  <Bar dataKey="recall" name="Ctx Recall" fill="#a78bfa" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>11. Agent Evaluation Score & Pass Trend</CardTitle>
            <CardDescription>
              Current pass rate: {metrics.agentEvalPassRate}% across{" "}
              {data.agentEvalCases.length} recorded test case(s)
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            {agentEvalChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                No agent evaluation test cases recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={agentEvalChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(154,171,193,0.14)"
                    vertical={false}
                  />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9aabc1" }} />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 10, fill: "#9aabc1" }}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Eval Score"
                    stroke="#45c49a"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="toolAcc"
                    name="Tool Selection %"
                    stroke="#78a9ff"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Breakdown & Priority Coverage */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Performance Summary (Jan – Apr 2027)</CardTitle>
          <CardDescription>
            Best-performing week, study hours, and completion per month
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {metrics.monthStats.map((ms) => (
            <div
              key={ms.monthKey}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{ms.label}</span>
                <span className="font-mono text-sm font-bold text-[#45c49a]">
                  {ms.completionPct}%
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {ms.completedSessions}/{ms.totalSessions} sessions ·{" "}
                {ms.studyHours}h studied
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Best:{" "}
                {ms.bestWeek
                  ? `W${ms.bestWeek.weekNumber} (${ms.bestWeek.completionPct}%)`
                  : "—"}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                Needs focus:{" "}
                {ms.weakestWeek
                  ? `W${ms.weakestWeek.weekNumber} (${ms.weakestWeek.completionPct}%)`
                  : "—"}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Achievement Badges (Section 17) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#e6bd68]" />
            Milestone Achievements (
            {data.achievements.filter((a) => a.unlocked).length}/
            {data.achievements.length})
          </CardTitle>
          <CardDescription>
            Automatically unlocked as you complete curriculum stages and the
            capstone
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {data.achievements.map((a) => (
            <div
              key={a.id}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-3",
                a.unlocked
                  ? "border-[#45c49a]/45 bg-[#45c49a]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] opacity-75"
              )}
            >
              <div className="mt-0.5">
                {a.unlocked ? (
                  <Trophy className="h-4 w-4 text-[#45c49a]" />
                ) : (
                  <Lock className="h-4 w-4 text-[var(--text-muted)]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  {a.title}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {a.description}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Priority Coverage Table */}
      <Card>
        <CardHeader>
          <CardTitle>Specialization Priority Coverage</CardTitle>
          <CardDescription>
            Ordered from Very High Priority core AI engineering tracks to
            Supporting modules
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {metrics.technologyStats.map((ts) => (
            <div
              key={ts.technology}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs"
            >
              <div className="flex items-center gap-2">
                <PriorityBadge priority={ts.priority} />
                <span className="font-semibold text-[var(--text-primary)]">
                  {ts.technology}
                </span>
              </div>
              <div className="flex items-center gap-4 font-mono text-[var(--text-secondary)]">
                <span>
                  {ts.completedSessions}/{ts.totalSessions} sessions
                </span>
                <span>
                  {ts.completedSubtopics}/{ts.totalSubtopics} subtopics
                </span>
                <span className="text-[#45c49a] font-bold">
                  {ts.completionPct}%
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
