import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import type {
  Achievement,
  AgentEvalCase,
  CertDomain,
  CurriculumSession,
  CustomTask,
  LearningPhase,
  LearningWeek,
  Project,
  ProjectMilestone,
  PriorityLevel,
  RagExperiment,
  RevisionItem,
  StudyLog,
  SubtopicItem,
  TopicItem,
  UserPreferences,
} from "@/types/tracker";
import { TECHNOLOGY_OPTIONS, TECHNOLOGY_PRIORITY_MAP } from "@/types/tracker";

export function getTodayIsoInTimezone(timezone = "Asia/Kolkata"): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return format(new Date(), "yyyy-MM-dd");
  }
}

export function formatReadableDate(
  isoDate: string,
  timezone = "Asia/Kolkata"
): string {
  try {
    const parsed = parseISO(isoDate);
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

export function formatDayHeader(isoDate: string): string {
  try {
    const parsed = parseISO(isoDate);
    return format(parsed, "EEEE, MMM d, yyyy").toUpperCase();
  } catch {
    return isoDate;
  }
}

export function safePercent(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((completed / total) * 1000) / 10;
}

export function priorityRank(priority: PriorityLevel): number {
  if (priority === "very_high") return 0;
  if (priority === "high") return 1;
  return 2;
}

export function priorityLabel(priority: PriorityLevel): string {
  if (priority === "very_high") return "VERY HIGH";
  if (priority === "high") return "HIGH";
  return "SUPPORTING";
}

export interface WeekStats {
  week: LearningWeek;
  totalSessions: number;
  completedSessions: number;
  pendingSessions: number;
  inProgressSessions: number;
  blockedSessions: number;
  completedSubtopics: number;
  totalSubtopics: number;
  subtopicCompletionPct: number;
  completionPct: number;
  studyMinutes: number;
  studyHours: number;
  plannedMinutes: number;
  targetHours: number;
}

export interface MonthStats {
  monthKey: "2027-01" | "2027-02" | "2027-03" | "2027-04";
  label: string;
  shortLabel: string;
  subtitle: string;
  totalSessions: number;
  completedSessions: number;
  pendingSessions: number;
  completionPct: number;
  studyMinutes: number;
  studyHours: number;
  weekNumbers: number[];
  bestWeek: { weekNumber: number; title: string; completionPct: number } | null;
  weakestWeek: { weekNumber: number; title: string; completionPct: number } | null;
  techBreakdown: Array<{
    technology: string;
    total: number;
    completed: number;
    pct: number;
  }>;
}

export interface TechnologyStat {
  technology: string;
  priority: PriorityLevel;
  totalSessions: number;
  completedSessions: number;
  completionPct: number;
  totalSubtopics: number;
  completedSubtopics: number;
  studyMinutes: number;
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  activeDates: string[];
}

export interface CatchUpSuggestion {
  sessionId: string;
  title: string;
  originalDate: string;
  technology: string;
  priority: PriorityLevel;
  suggestedDate: string;
  suggestedWeekNumber: number;
}

export interface DashboardMetrics {
  todayIso: string;
  officialTotalSessions: number; // 101
  officialCompletedSessions: number;
  officialPendingSessions: number;
  officialInProgressSessions: number;
  officialBlockedSessions: number;
  overallCompletionPct: number;
  totalActiveSubtopics: number;
  completedSubtopics: number;
  subtopicCompletionPct: number;
  customTasksTotal: number;
  customTasksCompleted: number;
  totalStudyMinutes: number;
  totalStudyHours: number;
  plannedTotalMinutes: number;
  plannedTotalHours: number;
  daysRemaining: number;
  streak: StreakStats;
  weekStats: WeekStats[];
  monthStats: MonthStats[];
  technologyStats: TechnologyStat[];
  weakSubtopicsCount: number;
  dueRevisionsCount: number;
  missedSessions: CurriculumSession[];
  catchUpSuggestions: CatchUpSuggestion[];
  capstoneCompletionPct: number;
  certWeightedScore: number;
  ragExperimentsCount: number;
  agentEvalPassRate: number;
}

export const MONTH_DEFINITIONS: Array<{
  monthKey: "2027-01" | "2027-02" | "2027-03" | "2027-04";
  label: string;
  shortLabel: string;
  subtitle: string;
}> = [
  {
    monthKey: "2027-01",
    label: "January 2027",
    shortLabel: "Jan",
    subtitle: "Python + LLMs + Prompting",
  },
  {
    monthKey: "2027-02",
    label: "February 2027",
    shortLabel: "Feb",
    subtitle: "LangChain + RAG + Evaluation",
  },
  {
    monthKey: "2027-03",
    label: "March 2027",
    shortLabel: "Mar",
    subtitle: "LangGraph + Agentic AI + MCP",
  },
  {
    monthKey: "2027-04",
    label: "April 2027",
    shortLabel: "Apr",
    subtitle: "Fine-tuning + Safety + Cloud + Capstone",
  },
];

export function resolveSessionWeekNumber(
  session: CurriculumSession,
  weeks: LearningWeek[]
): number {
  if (session.date) {
    const match = weeks.find(
      (w) => session.date >= w.startDate && session.date <= w.endDate
    );
    if (match) return match.weekNumber;
  }
  return session.weekNumber;
}

export function resolveSessionMonthKey(
  session: CurriculumSession
): "2027-01" | "2027-02" | "2027-03" | "2027-04" {
  const prefix = session.date.slice(0, 7);
  if (
    prefix === "2027-01" ||
    prefix === "2027-02" ||
    prefix === "2027-03" ||
    prefix === "2027-04"
  ) {
    return prefix;
  }
  if (prefix < "2027-01") return "2027-01";
  return "2027-04";
}

export function computeStreaks(
  studyLogs: StudyLog[],
  todayIso: string,
  minMinutes = 30
): StreakStats {
  const minutesByDate = new Map<string, number>();
  for (const log of studyLogs) {
    minutesByDate.set(
      log.date,
      (minutesByDate.get(log.date) ?? 0) + log.durationMinutes
    );
  }

  const activeDates = Array.from(minutesByDate.entries())
    .filter(([, mins]) => mins >= minMinutes)
    .map(([d]) => d)
    .sort();

  if (activeDates.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalActiveDays: 0,
      activeDates: [],
    };
  }

  const activeSet = new Set(activeDates);

  // Longest streak (allowing Sunday rest days to bridge Saturday -> Monday? Let's count consecutive calendar days, plus bridge Sunday if it's a rest day!)
  let longestStreak = 0;
  let running = 0;
  let prevDate: Date | null = null;

  for (const dStr of activeDates) {
    const cur = parseISO(dStr);
    if (!prevDate) {
      running = 1;
    } else {
      const diff = differenceInCalendarDays(cur, prevDate);
      // Allow diff === 1, or diff === 2 when the skipped day was Sunday (rest day)
      const prevPlusOne = addDays(prevDate, 1);
      const isSundayGap = diff === 2 && prevPlusOne.getDay() === 0;
      if (diff === 1 || isSundayGap) {
        running += 1;
      } else {
        running = 1;
      }
    }
    if (running > longestStreak) longestStreak = running;
    prevDate = cur;
  }

  // Current streak: check from today backward (or yesterday if today not logged yet, bridging Sunday rest day)
  let currentStreak = 0;
  let cursor = parseISO(todayIso);
  let cursorIso = format(cursor, "yyyy-MM-dd");

  if (!activeSet.has(cursorIso)) {
    // Allow yesterday or Saturday if today is Sunday/Monday
    const yesterday = addDays(cursor, -1);
    const yesterdayIso = format(yesterday, "yyyy-MM-dd");
    if (activeSet.has(yesterdayIso)) {
      cursor = yesterday;
      cursorIso = yesterdayIso;
    } else if (yesterday.getDay() === 0) {
      const saturday = addDays(cursor, -2);
      const satIso = format(saturday, "yyyy-MM-dd");
      if (activeSet.has(satIso)) {
        cursor = saturday;
        cursorIso = satIso;
      }
    }
  }

  while (activeSet.has(cursorIso)) {
    currentStreak += 1;
    const prev = addDays(cursor, -1);
    if (prev.getDay() === 0 && !activeSet.has(format(prev, "yyyy-MM-dd"))) {
      // Skip Sunday rest day when walking backward
      cursor = addDays(cursor, -2);
    } else {
      cursor = prev;
    }
    cursorIso = format(cursor, "yyyy-MM-dd");
  }

  return {
    currentStreak,
    longestStreak,
    totalActiveDays: activeDates.length,
    activeDates,
  };
}

export function buildCatchUpSuggestions(
  missedSessions: CurriculumSession[],
  allActiveSessions: CurriculumSession[],
  weeks: LearningWeek[],
  todayIso: string,
  endDate = "2027-04-30"
): CatchUpSuggestion[] {
  if (missedSessions.length === 0) return [];

  const sessionCountByDate = new Map<string, number>();
  for (const s of allActiveSessions) {
    sessionCountByDate.set(s.date, (sessionCountByDate.get(s.date) ?? 0) + 1);
  }

  const startCursor =
    todayIso > "2027-01-04" ? parseISO(todayIso) : parseISO("2027-01-04");
  const endObj = parseISO(endDate);
  const candidateDates: string[] = [];

  let cursor = startCursor;
  while (cursor <= endObj) {
    // Monday-Saturday only (Sunday is getDay() === 0)
    if (cursor.getDay() !== 0) {
      candidateDates.push(format(cursor, "yyyy-MM-dd"));
    }
    cursor = addDays(cursor, 1);
  }

  // Sort missed by priority (very_high first), then date
  const sortedMissed = [...missedSessions].sort((a, b) => {
    const pDiff = priorityRank(a.priority) - priorityRank(b.priority);
    if (pDiff !== 0) return pDiff;
    return a.date.localeCompare(b.date);
  });

  const virtualLoads = new Map(sessionCountByDate);
  const suggestions: CatchUpSuggestion[] = [];

  for (const session of sortedMissed) {
    // Find earliest available date with lowest load (preferring <= 1 extra session)
    let bestDate = candidateDates[0] ?? todayIso;
    let bestLoad = Infinity;
    for (const d of candidateDates) {
      const load = virtualLoads.get(d) ?? 0;
      if (load < bestLoad) {
        bestLoad = load;
        bestDate = d;
        if (load === 0) break;
      }
    }
    virtualLoads.set(bestDate, (virtualLoads.get(bestDate) ?? 0) + 1);

    const weekMatch = weeks.find(
      (w) => bestDate >= w.startDate && bestDate <= w.endDate
    );

    suggestions.push({
      sessionId: session.id,
      title: session.title,
      originalDate: session.date,
      technology: session.technology,
      priority: session.priority,
      suggestedDate: bestDate,
      suggestedWeekNumber: weekMatch?.weekNumber ?? session.weekNumber,
    });
  }

  return suggestions;
}

export function computeCertificationScore(domains: CertDomain[]): number {
  const totalWeight = domains.reduce(
    (sum, d) => sum + (Number(d.weightPercentage) || 0),
    0
  );
  if (totalWeight <= 0) return 0;

  const weighted = domains.reduce((sum, d) => {
    const totalTasks = d.tasks.length;
    const completedTasks = d.tasks.filter((t) => t.completed).length;
    const domainPct = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    return sum + domainPct * (Number(d.weightPercentage) || 0);
  }, 0);

  return Math.round((weighted / totalWeight) * 10) / 10;
}

export function evaluateAchievements(params: {
  existing: Achievement[];
  officialSessions: CurriculumSession[];
  milestones: ProjectMilestone[];
  capstoneProject: Project | undefined;
}): Achievement[] {
  const { existing, officialSessions, milestones, capstoneProject } = params;
  const completedCount = officialSessions.filter(
    (s) => s.status === "completed"
  ).length;

  const isWeeksComplete = (weekNums: number[]): boolean => {
    const weekSessions = officialSessions.filter((s) =>
      weekNums.includes(s.weekNumber)
    );
    return (
      weekSessions.length > 0 &&
      weekSessions.every((s) => s.status === "completed")
    );
  };

  const capstoneMilestonesDone =
    capstoneProject &&
    milestones
      .filter((m) => m.projectId === capstoneProject.id)
      .every((m) => m.completed);

  const unlockedMap: Record<string, boolean> = {
    first_session: completedCount >= 1,
    first_10_sessions: completedCount >= 10,
    python_foundation: isWeeksComplete([1, 2]),
    llm_fundamentals: isWeeksComplete([3, 4]),
    first_rag_app: isWeeksComplete([6]),
    advanced_rag: isWeeksComplete([7]),
    rag_evaluation: isWeeksComplete([8]),
    langgraph_completed: isWeeksComplete([9, 10]),
    first_ai_agent: isWeeksComplete([11]),
    mcp_server: isWeeksComplete([12]),
    first_ai_deployed: isWeeksComplete([16]),
    capstone_completed: isWeeksComplete([17]) || Boolean(capstoneMilestonesDone),
  };

  const now = new Date().toISOString();
  return existing.map((a) => {
    const shouldUnlock = unlockedMap[a.badgeKey] ?? a.unlocked;
    if (shouldUnlock && !a.unlocked) {
      return { ...a, unlocked: true, unlockedAt: now };
    }
    if (!shouldUnlock && a.unlocked) {
      return { ...a, unlocked: false, unlockedAt: null };
    }
    return a;
  });
}

export function computeDashboardMetrics(params: {
  weeks: LearningWeek[];
  sessions: CurriculumSession[];
  topics: TopicItem[];
  subtopics: SubtopicItem[];
  customTasks: CustomTask[];
  studyLogs: StudyLog[];
  projects: Project[];
  projectMilestones: ProjectMilestone[];
  certDomains: CertDomain[];
  revisionQueue: RevisionItem[];
  ragExperiments: RagExperiment[];
  agentEvalCases: AgentEvalCase[];
  preferences: UserPreferences;
  phases?: LearningPhase[];
  todayIso?: string;
}): DashboardMetrics {
  const {
    weeks,
    sessions,
    topics,
    subtopics,
    customTasks,
    studyLogs,
    projects,
    projectMilestones,
    certDomains,
    revisionQueue,
    ragExperiments,
    agentEvalCases,
    preferences,
  } = params;

  const todayIso =
    params.todayIso ?? getTodayIsoInTimezone(preferences.timezone);

  // Exclude archived items from all counts (Section 22)
  const activeSessions = sessions.filter((s) => !s.archived);
  const officialSessions = activeSessions.filter((s) => s.isOfficial);
  const activeTopics = topics.filter((t) => !t.archived);
  const activeTopicIds = new Set(activeTopics.map((t) => t.id));
  const activeSessionIds = new Set(activeSessions.map((s) => s.id));
  const activeSubtopics = subtopics.filter(
    (st) =>
      !st.archived &&
      activeSessionIds.has(st.sessionId) &&
      activeTopicIds.has(st.topicId)
  );
  const activeCustomTasks = customTasks.filter((c) => !c.archived);

  // Official denominator (101 by default)
  const officialTotalSessions = officialSessions.length;
  const officialCompletedSessions = officialSessions.filter(
    (s) => s.status === "completed"
  ).length;
  const officialInProgressSessions = officialSessions.filter(
    (s) => s.status === "in_progress"
  ).length;
  const officialBlockedSessions = officialSessions.filter(
    (s) => s.status === "blocked"
  ).length;
  const officialPendingSessions =
    officialTotalSessions - officialCompletedSessions;

  const overallCompletionPct = safePercent(
    officialCompletedSessions,
    officialTotalSessions
  );

  // Subtopic learning progress tracked separately (Section 22)
  const totalActiveSubtopics = activeSubtopics.length;
  const completedSubtopics = activeSubtopics.filter((st) => st.completed).length;
  const subtopicCompletionPct = safePercent(
    completedSubtopics,
    totalActiveSubtopics
  );

  // Custom tasks tracked separately (Section 22)
  const customTasksTotal = activeCustomTasks.length;
  const customTasksCompleted = activeCustomTasks.filter(
    (c) => c.status === "completed"
  ).length;

  // Study hours from real StudyLogs only
  const totalStudyMinutes = studyLogs.reduce(
    (sum, log) => sum + (log.durationMinutes || 0),
    0
  );
  const totalStudyHours = Math.round((totalStudyMinutes / 60) * 10) / 10;

  const plannedTotalMinutes = activeSessions.reduce(
    (sum, s) => sum + (s.estimatedMinutes || 0),
    0
  );
  const plannedTotalHours = Math.round((plannedTotalMinutes / 60) * 10) / 10;

  // Days remaining through Apr 30, 2027
  let daysRemaining = 0;
  try {
    const todayDate = parseISO(todayIso);
    const endDate = parseISO(preferences.endDate || "2027-04-30");
    daysRemaining = Math.max(0, differenceInCalendarDays(endDate, todayDate));
  } catch {
    daysRemaining = 0;
  }

  // Streaks (active day >= 30m)
  const streak = computeStreaks(
    studyLogs,
    todayIso,
    preferences.activeDayMinMinutes || 30
  );

  // Map study logs to session IDs for accurate week attribution
  const sessionById = new Map(activeSessions.map((s) => [s.id, s]));

  // Week Stats
  const sortedWeeks = [...weeks].sort((a, b) => a.weekNumber - b.weekNumber);
  const weekStats: WeekStats[] = sortedWeeks.map((week) => {
    const weekSessions = activeSessions.filter(
      (s) => resolveSessionWeekNumber(s, weeks) === week.weekNumber
    );
    const weekSessionIds = new Set(weekSessions.map((s) => s.id));
    const weekSubtopics = activeSubtopics.filter((st) =>
      weekSessionIds.has(st.sessionId)
    );

    const completedSessions = weekSessions.filter(
      (s) => s.status === "completed"
    ).length;
    const inProgressSessions = weekSessions.filter(
      (s) => s.status === "in_progress"
    ).length;
    const blockedSessions = weekSessions.filter(
      (s) => s.status === "blocked"
    ).length;
    const totalSessions = weekSessions.length;
    const pendingSessions = totalSessions - completedSessions;

    const completedSubs = weekSubtopics.filter((st) => st.completed).length;
    const totalSubs = weekSubtopics.length;

    const studyMinutes = studyLogs
      .filter((log) => {
        if (log.sessionId && sessionById.has(log.sessionId)) {
          const linked = sessionById.get(log.sessionId)!;
          return resolveSessionWeekNumber(linked, weeks) === week.weekNumber;
        }
        return log.date >= week.startDate && log.date <= week.endDate;
      })
      .reduce((sum, l) => sum + (l.durationMinutes || 0), 0);

    const plannedMinutes = weekSessions.reduce(
      (sum, s) => sum + (s.estimatedMinutes || 0),
      0
    );

    return {
      week,
      totalSessions,
      completedSessions,
      pendingSessions,
      inProgressSessions,
      blockedSessions,
      completedSubtopics: completedSubs,
      totalSubtopics: totalSubs,
      subtopicCompletionPct: safePercent(completedSubs, totalSubs),
      completionPct: safePercent(completedSessions, totalSessions),
      studyMinutes,
      studyHours: Math.round((studyMinutes / 60) * 10) / 10,
      plannedMinutes,
      targetHours: week.targetHours,
    };
  });

  // Month Stats (Calendar months Jan, Feb, Mar, Apr 2027)
  const monthStats: MonthStats[] = MONTH_DEFINITIONS.map((mDef) => {
    const monthSessions = activeSessions.filter(
      (s) => resolveSessionMonthKey(s) === mDef.monthKey
    );
    const totalSessions = monthSessions.length;
    const completedSessions = monthSessions.filter(
      (s) => s.status === "completed"
    ).length;
    const pendingSessions = totalSessions - completedSessions;

    const studyMinutes = studyLogs
      .filter((log) => log.date.startsWith(mDef.monthKey))
      .reduce((sum, l) => sum + (l.durationMinutes || 0), 0);

    const monthWeeks = weekStats.filter((ws) => ws.week.monthKey === mDef.monthKey);
    const weekNumbers = monthWeeks.map((ws) => ws.week.weekNumber);

    const sortedByPct = [...monthWeeks].sort(
      (a, b) => b.completionPct - a.completionPct
    );
    const bestWeek =
      sortedByPct.length > 0
        ? {
            weekNumber: sortedByPct[0].week.weekNumber,
            title: sortedByPct[0].week.title,
            completionPct: sortedByPct[0].completionPct,
          }
        : null;
    const weakestWeek =
      sortedByPct.length > 0
        ? {
            weekNumber: sortedByPct[sortedByPct.length - 1].week.weekNumber,
            title: sortedByPct[sortedByPct.length - 1].week.title,
            completionPct: sortedByPct[sortedByPct.length - 1].completionPct,
          }
        : null;

    const techMap = new Map<string, { total: number; completed: number }>();
    for (const s of monthSessions) {
      const cur = techMap.get(s.technology) ?? { total: 0, completed: 0 };
      cur.total += 1;
      if (s.status === "completed") cur.completed += 1;
      techMap.set(s.technology, cur);
    }

    const techBreakdown = Array.from(techMap.entries()).map(
      ([technology, counts]) => ({
        technology,
        total: counts.total,
        completed: counts.completed,
        pct: safePercent(counts.completed, counts.total),
      })
    );

    return {
      monthKey: mDef.monthKey,
      label: mDef.label,
      shortLabel: mDef.shortLabel,
      subtitle: mDef.subtitle,
      totalSessions,
      completedSessions,
      pendingSessions,
      completionPct: safePercent(completedSessions, totalSessions),
      studyMinutes,
      studyHours: Math.round((studyMinutes / 60) * 10) / 10,
      weekNumbers,
      bestWeek,
      weakestWeek,
      techBreakdown,
    };
  });

  // Technology Stats ordered by Priority (Very High -> High -> Supporting)
  const techNames = new Set<string>(TECHNOLOGY_OPTIONS);
  for (const s of activeSessions) techNames.add(s.technology);

  const technologyStats: TechnologyStat[] = Array.from(techNames)
    .map((tech) => {
      const techSessions = activeSessions.filter((s) => s.technology === tech);
      const techSessionIds = new Set(techSessions.map((s) => s.id));
      const techSubtopics = activeSubtopics.filter((st) =>
        techSessionIds.has(st.sessionId)
      );
      const completedTechSessions = techSessions.filter(
        (s) => s.status === "completed"
      ).length;
      const completedTechSubs = techSubtopics.filter((st) => st.completed).length;

      const studyMinutes = studyLogs
        .filter((log) => {
          if (!log.sessionId) return false;
          const s = sessionById.get(log.sessionId);
          return s?.technology === tech;
        })
        .reduce((sum, l) => sum + (l.durationMinutes || 0), 0);

      const priority = TECHNOLOGY_PRIORITY_MAP[tech] ?? "supporting";

      return {
        technology: tech,
        priority,
        totalSessions: techSessions.length,
        completedSessions: completedTechSessions,
        completionPct: safePercent(completedTechSessions, techSessions.length),
        totalSubtopics: techSubtopics.length,
        completedSubtopics: completedTechSubs,
        studyMinutes,
      };
    })
    .filter((t) => t.totalSessions > 0)
    .sort((a, b) => {
      const rankDiff = priorityRank(a.priority) - priorityRank(b.priority);
      if (rankDiff !== 0) return rankDiff;
      return b.totalSessions - a.totalSessions;
    });

  // Weak subtopics & due revisions
  const weakSubtopicsCount = activeSubtopics.filter(
    (st) =>
      st.understanding === "not_understood" ||
      st.understanding === "needs_revision"
  ).length;

  const dueRevisionsCount = revisionQueue.filter(
    (r) => !r.completed && r.revisionDate <= todayIso
  ).length;

  // Missed sessions & catch-up suggestions
  const missedSessions = officialSessions.filter(
    (s) => s.date < todayIso && s.status !== "completed"
  );
  const catchUpSuggestions = buildCatchUpSuggestions(
    missedSessions,
    activeSessions,
    weeks,
    todayIso,
    preferences.endDate
  );

  // Capstone progress
  const capstone = projects.find((p) => p.isCapstone) ?? projects[0];
  const capstoneMilestones = capstone
    ? projectMilestones.filter((m) => m.projectId === capstone.id)
    : [];
  const capstoneCompletionPct = safePercent(
    capstoneMilestones.filter((m) => m.completed).length,
    capstoneMilestones.length
  );

  const certWeightedScore = computeCertificationScore(certDomains);

  const agentEvalPassRate = safePercent(
    agentEvalCases.filter((c) => c.passed).length,
    agentEvalCases.length
  );

  return {
    todayIso,
    officialTotalSessions,
    officialCompletedSessions,
    officialPendingSessions,
    officialInProgressSessions,
    officialBlockedSessions,
    overallCompletionPct,
    totalActiveSubtopics,
    completedSubtopics,
    subtopicCompletionPct,
    customTasksTotal,
    customTasksCompleted,
    totalStudyMinutes,
    totalStudyHours,
    plannedTotalMinutes,
    plannedTotalHours,
    daysRemaining,
    streak,
    weekStats,
    monthStats,
    technologyStats,
    weakSubtopicsCount,
    dueRevisionsCount,
    missedSessions,
    catchUpSuggestions,
    capstoneCompletionPct,
    certWeightedScore,
    ragExperimentsCount: ragExperiments.length,
    agentEvalPassRate,
  };
}
