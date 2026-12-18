"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { addDays, format, parseISO } from "date-fns";
import { toast } from "sonner";
import {
  computeDashboardMetrics,
  evaluateAchievements,
  getTodayIsoInTimezone,
  type DashboardMetrics,
} from "@/lib/calculations";
import {
  buildDefaultPreferences,
} from "@/lib/curriculum-seed";
import {
  exportAllTrackerData,
  getDb,
  importTrackerBackup,
  loadAllTrackerData,
  resetAllProgress,
} from "@/lib/db";
import { trackerExportSchema } from "@/lib/backup-schema";
import type {
  Achievement,
  AgentEvalCase,
  CertAttempt,
  CertDomain,
  CertProfile,
  CurriculumSession,
  CustomTask,
  JournalEntry,
  LearningPhase,
  LearningWeek,
  MonthlyReview,
  PriorityLevel,
  Project,
  ProjectMilestone,
  ProjectStatus,
  RagExperiment,
  ResourceItem,
  ResourceType,
  RevisionItem,
  SessionStatus,
  StudyLog,
  StudyMode,
  StudySource,
  SubtopicItem,
  TopicItem,
  TrackerExportPayload,
  UnderstandingLevel,
  UserPreferences,
  WeeklyReview,
} from "@/types/tracker";

export interface TrackerDataState {
  learningPhases: LearningPhase[];
  weeks: LearningWeek[];
  sessions: CurriculumSession[];
  topics: TopicItem[];
  subtopics: SubtopicItem[];
  customTasks: CustomTask[];
  studyLogs: StudyLog[];
  weeklyReviews: WeeklyReview[];
  monthlyReviews: MonthlyReview[];
  projects: Project[];
  projectMilestones: ProjectMilestone[];
  resources: ResourceItem[];
  revisionQueue: RevisionItem[];
  ragExperiments: RagExperiment[];
  agentEvalCases: AgentEvalCase[];
  certDomains: CertDomain[];
  certAttempts: CertAttempt[];
  certProfile: CertProfile | null;
  journalEntries: JournalEntry[];
  achievements: Achievement[];
  preferences: UserPreferences;
}

export interface TimerState {
  isOpen: boolean;
  mode: "25m" | "50m" | "60m" | "90m" | "custom";
  durationMinutes: number;
  secondsLeft: number;
  elapsedSeconds: number;
  isRunning: boolean;
  isPaused: boolean;
  linkedSessionId: string | null;
  notes: string;
}

export interface CloudSyncState {
  configured: boolean;
  requiresPasskey: boolean;
  status:
    | "checking"
    | "unconfigured"
    | "ready"
    | "syncing"
    | "synced"
    | "locked"
    | "error";
  lastSyncedAt: string | null;
  cloudUpdatedAt: string | null;
  error: string | null;
}

const SYNC_PASSKEY_STORAGE_KEY = "agentic-ai-tracker-sync-key";
const CLOUD_TS_STORAGE_KEY = "agentic-ai-tracker-cloud-ts";

function readStoredSyncPasskey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(SYNC_PASSKEY_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function readStoredCloudTs(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(CLOUD_TS_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function writeStoredCloudTs(ts: string): void {
  if (typeof window === "undefined") return;
  try {
    if (ts) {
      window.localStorage.setItem(CLOUD_TS_STORAGE_KEY, ts);
    } else {
      window.localStorage.removeItem(CLOUD_TS_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function checkHasUserProgress(raw: {
  sessions: CurriculumSession[];
  subtopics: SubtopicItem[];
  studyLogs: StudyLog[];
  journalEntries: JournalEntry[];
  ragExperiments: RagExperiment[];
  agentEvalCases: AgentEvalCase[];
  customTasks: CustomTask[];
}): boolean {
  return (
    raw.sessions.some((s) => s.status !== "pending" || Boolean(s.notes)) ||
    raw.subtopics.some((st) => st.completed) ||
    raw.studyLogs.length > 0 ||
    raw.journalEntries.length > 0 ||
    raw.ragExperiments.length > 0 ||
    raw.agentEvalCases.length > 0 ||
    raw.customTasks.length > 0
  );
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 10)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

interface TrackerContextValue {
  loading: boolean;
  data: TrackerDataState;
  metrics: DashboardMetrics;
  theme: "dark" | "light";
  toggleTheme: () => Promise<void>;
  reload: () => Promise<void>;

  // Modals
  isQuickAddOpen: boolean;
  setQuickAddOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  isCloudModalOpen: boolean;
  setCloudModalOpen: (open: boolean) => void;

  // Timer
  timer: TimerState;
  openTimer: (sessionId?: string | null) => void;
  closeTimer: () => void;
  setTimerPreset: (
    mode: "25m" | "50m" | "60m" | "90m" | "custom",
    customMinutes?: number
  ) => void;
  setTimerLinkedSession: (sessionId: string | null) => void;
  setTimerNotes: (notes: string) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  stopAndSaveTimer: (overrideNotes?: string) => Promise<void>;

  // Study Logs
  logStudyTime: (input: {
    sessionId?: string | null;
    date: string;
    durationMinutes: number;
    mode: StudyMode;
    source: StudySource;
    notes?: string;
  }) => Promise<void>;
  deleteStudyLog: (id: string) => Promise<void>;

  // Session CRUD
  toggleSessionComplete: (session: CurriculumSession) => Promise<void>;
  updateSession: (
    sessionId: string,
    updates: Partial<CurriculumSession>
  ) => Promise<void>;
  addCustomSession: (input: {
    date: string;
    title: string;
    description: string;
    technology: string;
    priority: PriorityLevel;
    estimatedMinutes: number;
    practicalExercise: string;
    weekNumber?: number;
  }) => Promise<string>;
  archiveSession: (sessionId: string, archived: boolean) => Promise<void>;
  deleteSession: (sessionId: string) => Promise<void>;
  applyCatchUpMoves: (
    moves: Array<{ sessionId: string; newDate: string; newWeekNumber: number }>
  ) => Promise<void>;

  // Topic & Subtopic CRUD + Reorder + Move
  addTopic: (sessionId: string, title: string) => Promise<void>;
  updateTopic: (topicId: string, title: string) => Promise<void>;
  deleteTopic: (topicId: string) => Promise<void>;
  reorderTopics: (sessionId: string, orderedTopicIds: string[]) => Promise<void>;
  moveTopicToSession: (topicId: string, targetSessionId: string) => Promise<void>;

  addSubtopic: (
    sessionId: string,
    topicId: string,
    title: string
  ) => Promise<void>;
  toggleSubtopicComplete: (subtopicId: string) => Promise<void>;
  updateSubtopic: (
    subtopicId: string,
    updates: Partial<SubtopicItem>
  ) => Promise<void>;
  deleteSubtopic: (subtopicId: string) => Promise<void>;
  reorderSubtopics: (
    topicId: string,
    orderedSubtopicIds: string[]
  ) => Promise<void>;

  // Custom Tasks
  addCustomTask: (input: {
    title: string;
    description?: string;
    technology: string;
    priority: PriorityLevel;
    plannedDate?: string | null;
    estimatedMinutes?: number;
    notes?: string;
  }) => Promise<void>;
  updateCustomTask: (id: string, updates: Partial<CustomTask>) => Promise<void>;
  toggleCustomTaskComplete: (id: string) => Promise<void>;
  deleteCustomTask: (id: string) => Promise<void>;

  // Weekly & Monthly Reviews
  saveWeeklyReview: (
    weekNumber: number,
    fields: Omit<WeeklyReview, "id" | "weekNumber" | "updatedAt">
  ) => Promise<void>;
  saveMonthlyReview: (
    monthKey: MonthlyReview["monthKey"],
    fields: Omit<MonthlyReview, "id" | "monthKey" | "updatedAt">
  ) => Promise<void>;

  // Projects
  addProject: (input: {
    title: string;
    description: string;
    techStack: string[];
    repoUrl?: string;
    deployUrl?: string;
    notes?: string;
    milestones?: string[];
  }) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  toggleMilestone: (milestoneId: string) => Promise<void>;
  addMilestone: (projectId: string, title: string) => Promise<void>;
  deleteMilestone: (milestoneId: string) => Promise<void>;

  // Resources
  addResource: (input: {
    title: string;
    url: string;
    type: ResourceType;
    technology: string;
    topicTag?: string;
    sessionId?: string | null;
    notes?: string;
  }) => Promise<void>;
  deleteResource: (id: string) => Promise<void>;

  // Journal
  saveJournalEntry: (
    entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt"> & {
      id?: string;
    }
  ) => Promise<void>;
  deleteJournalEntry: (id: string) => Promise<void>;

  // Revision Queue
  addToRevisionQueue: (input: {
    title: string;
    sourceType: RevisionItem["sourceType"];
    sourceId?: string | null;
    sessionId?: string | null;
    technology: string;
    revisionDate?: string;
    reminderDays?: number;
    confidenceLevel?: 1 | 2 | 3 | 4 | 5;
    notes?: string;
  }) => Promise<void>;
  recordRevisionAttempt: (
    id: string,
    confidenceLevel: 1 | 2 | 3 | 4 | 5,
    notes: string,
    nextReminderDays?: number
  ) => Promise<void>;
  updateRevisionItem: (id: string, updates: Partial<RevisionItem>) => Promise<void>;
  deleteRevisionItem: (id: string) => Promise<void>;

  // RAG Experiments
  addRagExperiment: (
    exp: Omit<RagExperiment, "id" | "createdAt">
  ) => Promise<void>;
  updateRagExperiment: (
    id: string,
    updates: Partial<RagExperiment>
  ) => Promise<void>;
  deleteRagExperiment: (id: string) => Promise<void>;

  // Agent Evaluation
  addAgentEvalCase: (
    item: Omit<AgentEvalCase, "id" | "createdAt">
  ) => Promise<void>;
  updateAgentEvalCase: (
    id: string,
    updates: Partial<AgentEvalCase>
  ) => Promise<void>;
  deleteAgentEvalCase: (id: string) => Promise<void>;

  // Certification
  updateCertProfile: (updates: Partial<CertProfile>) => Promise<void>;
  updateCertDomain: (
    domainId: string,
    updates: Partial<CertDomain>
  ) => Promise<void>;
  addCertAttempt: (
    attempt: Omit<CertAttempt, "id" | "createdAt">
  ) => Promise<void>;
  deleteCertAttempt: (id: string) => Promise<void>;

  // Preferences, Backup & Cloud Sync
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<void>;
  exportJsonBackup: () => Promise<TrackerExportPayload>;
  importJsonBackup: (rawJson: string) => Promise<void>;
  resetProgress: () => Promise<void>;
  cloudSync: CloudSyncState;
  syncPasskey: string;
  setSyncPasskey: (key: string) => void;
  checkCloudSync: (overridePasskey?: string) => Promise<void>;
  pushToCloud: (opts?: { silent?: boolean; overridePasskey?: string }) => Promise<boolean>;
  pullFromCloud: (opts?: { silent?: boolean; overridePasskey?: string }) => Promise<boolean>;
}

const TrackerContext = createContext<TrackerContextValue | null>(null);

const EMPTY_DATA: TrackerDataState = {
  learningPhases: [],
  weeks: [],
  sessions: [],
  topics: [],
  subtopics: [],
  customTasks: [],
  studyLogs: [],
  weeklyReviews: [],
  monthlyReviews: [],
  projects: [],
  projectMilestones: [],
  resources: [],
  revisionQueue: [],
  ragExperiments: [],
  agentEvalCases: [],
  certDomains: [],
  certAttempts: [],
  certProfile: null,
  journalEntries: [],
  achievements: [],
  preferences: buildDefaultPreferences(),
};

export function TrackerProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<TrackerDataState>(EMPTY_DATA);
  const [todayIso, setTodayIso] = useState<string>("2027-01-04");
  const [isQuickAddOpen, setQuickAddOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isCloudModalOpen, setCloudModalOpen] = useState(false);
  const [syncPasskey, setSyncPasskeyState] = useState<string>(() =>
    readStoredSyncPasskey()
  );
  const [cloudSync, setCloudSync] = useState<CloudSyncState>({
    configured: false,
    requiresPasskey: false,
    status: "checking",
    lastSyncedAt: null,
    cloudUpdatedAt: null,
    error: null,
  });
  const skipNextAutoSyncRef = useRef(true);
  const syncPasskeyRef = useRef(syncPasskey);
  useEffect(() => {
    syncPasskeyRef.current = syncPasskey;
  }, [syncPasskey]);

  const setSyncPasskey = useCallback((key: string) => {
    setSyncPasskeyState(key);
    syncPasskeyRef.current = key;
    if (typeof window !== "undefined") {
      try {
        if (key) {
          window.localStorage.setItem(SYNC_PASSKEY_STORAGE_KEY, key);
        } else {
          window.localStorage.removeItem(SYNC_PASSKEY_STORAGE_KEY);
        }
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const [timer, setTimer] = useState<TimerState>({
    isOpen: false,
    mode: "50m",
    durationMinutes: 50,
    secondsLeft: 50 * 60,
    elapsedSeconds: 0,
    isRunning: false,
    isPaused: false,
    linkedSessionId: null,
    notes: "",
  });

  const refreshAchievementsIfNeeded = useCallback(
    async (
      sessions: CurriculumSession[],
      projects: Project[],
      milestones: ProjectMilestone[],
      currentAchievements: Achievement[]
    ) => {
      const capstone = projects.find((p) => p.isCapstone) ?? projects[0];
      const evaluated = evaluateAchievements({
        existing: currentAchievements,
        officialSessions: sessions.filter((s) => !s.archived && s.isOfficial),
        milestones,
        capstoneProject: capstone,
      });

      const changed = evaluated.filter((a, i) => {
        const prev = currentAchievements[i];
        return !prev || prev.unlocked !== a.unlocked;
      });

      if (changed.length > 0) {
        const db = getDb();
        await db.achievements.bulkPut(evaluated);
        for (const item of changed) {
          if (item.unlocked) {
            toast.success(`Milestone Unlocked: ${item.title}`);
          }
        }
        return evaluated;
      }
      return currentAchievements;
    },
    []
  );

  const reload = useCallback(async () => {
    const raw = await loadAllTrackerData();
    const prefs = raw.userPreferences[0] ?? buildDefaultPreferences();
    setData({
      learningPhases: raw.learningPhases,
      weeks: raw.weeks,
      sessions: raw.sessions,
      topics: raw.topics,
      subtopics: raw.subtopics,
      customTasks: raw.customTasks,
      studyLogs: raw.studyLogs,
      weeklyReviews: raw.weeklyReviews,
      monthlyReviews: raw.monthlyReviews,
      projects: raw.projects,
      projectMilestones: raw.projectMilestones,
      resources: raw.resources,
      revisionQueue: raw.revisionQueue,
      ragExperiments: raw.ragExperiments,
      agentEvalCases: raw.agentEvalCases,
      certDomains: raw.certDomains,
      certAttempts: raw.certAttempts,
      certProfile: raw.certProfile[0] ?? null,
      journalEntries: raw.journalEntries,
      achievements: raw.achievements,
      preferences: prefs,
    });
    setTodayIso(getTodayIsoInTimezone(prefs.timezone));
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    loadAllTrackerData().then(async (raw) => {
      if (!active) return;
      const prefs = raw.userPreferences[0] ?? buildDefaultPreferences();
      const loadedState: TrackerDataState = {
        learningPhases: raw.learningPhases,
        weeks: raw.weeks,
        sessions: raw.sessions,
        topics: raw.topics,
        subtopics: raw.subtopics,
        customTasks: raw.customTasks,
        studyLogs: raw.studyLogs,
        weeklyReviews: raw.weeklyReviews,
        monthlyReviews: raw.monthlyReviews,
        projects: raw.projects,
        projectMilestones: raw.projectMilestones,
        resources: raw.resources,
        revisionQueue: raw.revisionQueue,
        ragExperiments: raw.ragExperiments,
        agentEvalCases: raw.agentEvalCases,
        certDomains: raw.certDomains,
        certAttempts: raw.certAttempts,
        certProfile: raw.certProfile[0] ?? null,
        journalEntries: raw.journalEntries,
        achievements: raw.achievements,
        preferences: prefs,
      };
      skipNextAutoSyncRef.current = true;
      setData(loadedState);
      setTodayIso(getTodayIsoInTimezone(prefs.timezone));
      setLoading(false);

      // Probe optional Supabase Postgres sync (no login required)
      try {
        const key = syncPasskeyRef.current;
        const res = await fetch("/api/sync", {
          method: "GET",
          headers: key ? { "x-sync-key": key } : {},
          cache: "no-store",
        });
        if (!active) return;
        if (res.status === 401) {
          setCloudSync({
            configured: true,
            requiresPasskey: true,
            status: "locked",
            lastSyncedAt: null,
            cloudUpdatedAt: null,
            error: "Enter your SYNC_PASSKEY in Settings to sync with Supabase.",
          });
          return;
        }
        const json = (await res.json()) as {
          configured?: boolean;
          requiresPasskey?: boolean;
          hasSnapshot?: boolean;
          updatedAt?: string | null;
          payload?: unknown;
          error?: string;
        };
        if (!res.ok) {
          setCloudSync({
            configured: Boolean(json.configured),
            requiresPasskey: Boolean(json.requiresPasskey),
            status: "error",
            lastSyncedAt: null,
            cloudUpdatedAt: null,
            error: json.error || "Failed to connect to Supabase sync.",
          });
          return;
        }
        if (!json.configured) {
          setCloudSync({
            configured: false,
            requiresPasskey: false,
            status: "unconfigured",
            lastSyncedAt: null,
            cloudUpdatedAt: null,
            error: null,
          });
          return;
        }

        const hasLocalActivity = checkHasUserProgress(raw);
        const storedTs = readStoredCloudTs();
        const cloudIsNewer =
          Boolean(json.updatedAt) &&
          (!storedTs || json.updatedAt! > storedTs);

        if (
          json.hasSnapshot &&
          json.payload &&
          (!hasLocalActivity || (Boolean(storedTs) && cloudIsNewer))
        ) {
          const validated = trackerExportSchema.safeParse(json.payload);
          if (validated.success) {
            await importTrackerBackup(validated.data as TrackerExportPayload);
            if (json.updatedAt) writeStoredCloudTs(json.updatedAt);
            skipNextAutoSyncRef.current = true;
            await reload();
            if (!active) return;
            setCloudSync({
              configured: true,
              requiresPasskey: Boolean(json.requiresPasskey),
              status: "synced",
              lastSyncedAt: new Date().toISOString(),
              cloudUpdatedAt: json.updatedAt ?? null,
              error: null,
            });
            toast.success("Synced latest progress from Supabase.");
            return;
          }
        }

        // If browser has local progress and cloud is completely empty, upload automatically
        if (hasLocalActivity && !json.hasSnapshot) {
          const payload = await exportAllTrackerData();
          const upRes = await fetch("/api/sync", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(key ? { "x-sync-key": key } : {}),
            },
            body: JSON.stringify(payload),
          });
          if (upRes.ok) {
            const upJson = (await upRes.json()) as { updatedAt?: string };
            const ts = upJson.updatedAt ?? new Date().toISOString();
            writeStoredCloudTs(ts);
            if (!active) return;
            setCloudSync({
              configured: true,
              requiresPasskey: Boolean(json.requiresPasskey),
              status: "synced",
              lastSyncedAt: ts,
              cloudUpdatedAt: ts,
              error: null,
            });
            return;
          }
        }

        if (json.updatedAt && !storedTs && !hasLocalActivity) {
          writeStoredCloudTs(json.updatedAt);
        }

        setCloudSync({
          configured: true,
          requiresPasskey: Boolean(json.requiresPasskey),
          status: json.hasSnapshot ? "synced" : "ready",
          lastSyncedAt: null,
          cloudUpdatedAt: json.updatedAt ?? null,
          error: null,
        });
      } catch {
        if (!active) return;
        setCloudSync((prev) => ({
          ...prev,
          status: "unconfigured",
        }));
      }
    });
    return () => {
      active = false;
    };
  }, [reload]);

  // Sync theme class on document.documentElement
  const theme = data.preferences.theme;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Timer interval
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (!timer.isRunning) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.secondsLeft <= 1) {
          return {
            ...prev,
            secondsLeft: 0,
            elapsedSeconds: prev.elapsedSeconds + 1,
            isRunning: false,
            isPaused: false,
          };
        }
        return {
          ...prev,
          secondsLeft: prev.secondsLeft - 1,
          elapsedSeconds: prev.elapsedSeconds + 1,
        };
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timer.isRunning]);

  // Notify when countdown reaches 0 naturally (never auto-completes tasks!)
  const prevSecondsRef = useRef(timer.secondsLeft);
  useEffect(() => {
    if (prevSecondsRef.current > 0 && timer.secondsLeft === 0 && timer.elapsedSeconds > 0) {
      toast.info("Focus timer finished! Save your study log when ready.");
    }
    prevSecondsRef.current = timer.secondsLeft;
  }, [timer.secondsLeft, timer.elapsedSeconds]);

  const metrics = useMemo(
    () =>
      computeDashboardMetrics({
        weeks: data.weeks,
        sessions: data.sessions,
        topics: data.topics,
        subtopics: data.subtopics,
        customTasks: data.customTasks,
        studyLogs: data.studyLogs,
        projects: data.projects,
        projectMilestones: data.projectMilestones,
        certDomains: data.certDomains,
        revisionQueue: data.revisionQueue,
        ragExperiments: data.ragExperiments,
        agentEvalCases: data.agentEvalCases,
        preferences: data.preferences,
        phases: data.learningPhases,
        todayIso,
      }),
    [data, todayIso]
  );

  // Keyboard shortcuts: Ctrl/Cmd+K for search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updatePreferences = useCallback(
    async (updates: Partial<UserPreferences>) => {
      const db = getDb();
      const next: UserPreferences = {
        ...data.preferences,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      await db.userPreferences.put(next);
      setData((prev) => ({ ...prev, preferences: next }));
      if (updates.timezone) {
        setTodayIso(getTodayIsoInTimezone(updates.timezone));
      }
    },
    [data.preferences]
  );

  const toggleTheme = useCallback(async () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    await updatePreferences({ theme: nextTheme });
  }, [theme, updatePreferences]);

  // Timer controls
  const openTimer = useCallback((sessionId?: string | null) => {
    setTimer((prev) => ({
      ...prev,
      isOpen: true,
      linkedSessionId: sessionId !== undefined ? sessionId : prev.linkedSessionId,
    }));
  }, []);

  const closeTimer = useCallback(() => {
    setTimer((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const setTimerPreset = useCallback(
    (mode: "25m" | "50m" | "60m" | "90m" | "custom", customMinutes = 45) => {
      const mins =
        mode === "25m"
          ? 25
          : mode === "50m"
          ? 50
          : mode === "60m"
          ? 60
          : mode === "90m"
          ? 90
          : Math.max(1, Math.min(240, customMinutes));
      setTimer((prev) => ({
        ...prev,
        mode,
        durationMinutes: mins,
        secondsLeft: mins * 60,
        elapsedSeconds: 0,
        isRunning: false,
        isPaused: false,
      }));
    },
    []
  );

  const setTimerLinkedSession = useCallback((sessionId: string | null) => {
    setTimer((prev) => ({ ...prev, linkedSessionId: sessionId }));
  }, []);

  const setTimerNotes = useCallback((notes: string) => {
    setTimer((prev) => ({ ...prev, notes }));
  }, []);

  const startTimer = useCallback(() => {
    setTimer((prev) => ({ ...prev, isRunning: true, isPaused: false }));
  }, []);

  const pauseTimer = useCallback(() => {
    setTimer((prev) => ({ ...prev, isRunning: false, isPaused: true }));
  }, []);

  const resumeTimer = useCallback(() => {
    setTimer((prev) => ({ ...prev, isRunning: true, isPaused: false }));
  }, []);

  const resetTimer = useCallback(() => {
    setTimer((prev) => ({
      ...prev,
      secondsLeft: prev.durationMinutes * 60,
      elapsedSeconds: 0,
      isRunning: false,
      isPaused: false,
    }));
  }, []);

  const logStudyTime = useCallback(
    async (input: {
      sessionId?: string | null;
      date: string;
      durationMinutes: number;
      mode: StudyMode;
      source: StudySource;
      notes?: string;
    }) => {
      const db = getDb();
      const entry: StudyLog = {
        id: makeId("log"),
        sessionId: input.sessionId ?? null,
        date: input.date,
        durationMinutes: Math.max(1, Math.round(input.durationMinutes)),
        mode: input.mode,
        source: input.source,
        notes: input.notes ?? "",
        createdAt: new Date().toISOString(),
      };
      await db.studyLogs.put(entry);
      setData((prev) => ({ ...prev, studyLogs: [...prev.studyLogs, entry] }));
      toast.success(`Logged ${entry.durationMinutes} min of study time.`);
    },
    []
  );

  const deleteStudyLog = useCallback(async (id: string) => {
    const db = getDb();
    await db.studyLogs.delete(id);
    setData((prev) => ({
      ...prev,
      studyLogs: prev.studyLogs.filter((l) => l.id !== id),
    }));
  }, []);

  const stopAndSaveTimer = useCallback(
    async (overrideNotes?: string) => {
      const elapsedMins = Math.max(
        1,
        Math.round(timer.elapsedSeconds / 60) ||
          (timer.secondsLeft === 0 ? timer.durationMinutes : 1)
      );
      const todayIso = getTodayIsoInTimezone(data.preferences.timezone);
      await logStudyTime({
        sessionId: timer.linkedSessionId,
        date: todayIso,
        durationMinutes: elapsedMins,
        mode: timer.mode,
        source: "timer",
        notes: overrideNotes !== undefined ? overrideNotes : timer.notes,
      });
      setTimer((prev) => ({
        ...prev,
        secondsLeft: prev.durationMinutes * 60,
        elapsedSeconds: 0,
        isRunning: false,
        isPaused: false,
        notes: "",
      }));
    },
    [timer, data.preferences.timezone, logStudyTime]
  );

  // Session CRUD
  const toggleSessionComplete = useCallback(
    async (session: CurriculumSession) => {
      const db = getDb();
      const nextStatus: SessionStatus =
        session.status === "completed" ? "pending" : "completed";
      const updated: CurriculumSession = {
        ...session,
        status: nextStatus,
        completedAt:
          nextStatus === "completed" ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString(),
      };
      await db.sessions.put(updated);
      const nextSessions = data.sessions.map((s) =>
        s.id === session.id ? updated : s
      );
      const nextAchievements = await refreshAchievementsIfNeeded(
        nextSessions,
        data.projects,
        data.projectMilestones,
        data.achievements
      );
      setData((prev) => ({
        ...prev,
        sessions: nextSessions,
        achievements: nextAchievements,
      }));
      toast.success(
        nextStatus === "completed"
          ? `Completed: ${session.title}`
          : `Reopened: ${session.title}`
      );
    },
    [
      data.sessions,
      data.projects,
      data.projectMilestones,
      data.achievements,
      refreshAchievementsIfNeeded,
    ]
  );

  const updateSession = useCallback(
    async (sessionId: string, updates: Partial<CurriculumSession>) => {
      const db = getDb();
      const existing = data.sessions.find((s) => s.id === sessionId);
      if (!existing) return;

      let nextDayLabel = updates.dayLabel ?? existing.dayLabel;
      if (updates.date && updates.date !== existing.date) {
        try {
          nextDayLabel = format(parseISO(updates.date), "EEEE, MMM d, yyyy");
        } catch {
          nextDayLabel = updates.date;
        }
      }

      const nextStatus = updates.status ?? existing.status;
      const completedAt =
        nextStatus === "completed"
          ? existing.completedAt ?? new Date().toISOString()
          : updates.status !== undefined
          ? null
          : existing.completedAt;

      const updated: CurriculumSession = {
        ...existing,
        ...updates,
        dayLabel: nextDayLabel,
        completedAt,
        updatedAt: new Date().toISOString(),
      };
      await db.sessions.put(updated);
      const nextSessions = data.sessions.map((s) =>
        s.id === sessionId ? updated : s
      );
      const nextAchievements = await refreshAchievementsIfNeeded(
        nextSessions,
        data.projects,
        data.projectMilestones,
        data.achievements
      );
      setData((prev) => ({
        ...prev,
        sessions: nextSessions,
        achievements: nextAchievements,
      }));
    },
    [
      data.sessions,
      data.projects,
      data.projectMilestones,
      data.achievements,
      refreshAchievementsIfNeeded,
    ]
  );

  const addCustomSession = useCallback(
    async (input: {
      date: string;
      title: string;
      description: string;
      technology: string;
      priority: PriorityLevel;
      estimatedMinutes: number;
      practicalExercise: string;
      weekNumber?: number;
    }): Promise<string> => {
      const db = getDb();
      const matchedWeek =
        data.weeks.find(
          (w) => input.date >= w.startDate && input.date <= w.endDate
        ) ?? data.weeks.find((w) => w.weekNumber === input.weekNumber);

      let dayLabel = input.date;
      try {
        dayLabel = format(parseISO(input.date), "EEEE, MMM d, yyyy");
      } catch {
        // fallback
      }

      const id = makeId("custom-session");
      const newSession: CurriculumSession = {
        id,
        weekNumber: matchedWeek?.weekNumber ?? input.weekNumber ?? 1,
        phaseId: matchedWeek?.phaseId ?? "phase-1",
        date: input.date,
        dayLabel,
        title: input.title,
        description: input.description,
        technology: input.technology,
        priority: input.priority,
        estimatedMinutes: input.estimatedMinutes || 60,
        practicalExercise: input.practicalExercise,
        status: "pending",
        completedAt: null,
        notes: "",
        resourceLinks: [],
        isOfficial: false,
        archived: false,
        orderIndex: data.sessions.length,
        updatedAt: new Date().toISOString(),
      };
      await db.sessions.put(newSession);
      setData((prev) => ({ ...prev, sessions: [...prev.sessions, newSession] }));
      toast.success("Added custom learning session.");
      return id;
    },
    [data.weeks, data.sessions.length]
  );

  const archiveSession = useCallback(
    async (sessionId: string, archived: boolean) => {
      await updateSession(sessionId, { archived });
      toast.success(archived ? "Session archived." : "Session restored.");
    },
    [updateSession]
  );

  const deleteSession = useCallback(async (sessionId: string) => {
    const db = getDb();
    await db.transaction(
      "rw",
      [db.sessions, db.topics, db.subtopics],
      async () => {
        await db.sessions.delete(sessionId);
        await db.topics.where("sessionId").equals(sessionId).delete();
        await db.subtopics.where("sessionId").equals(sessionId).delete();
      }
    );
    setData((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== sessionId),
      topics: prev.topics.filter((t) => t.sessionId !== sessionId),
      subtopics: prev.subtopics.filter((st) => st.sessionId !== sessionId),
    }));
    toast.success("Deleted session.");
  }, []);

  const applyCatchUpMoves = useCallback(
    async (
      moves: Array<{ sessionId: string; newDate: string; newWeekNumber: number }>
    ) => {
      const db = getDb();
      const now = new Date().toISOString();
      const moveMap = new Map(moves.map((m) => [m.sessionId, m]));
      const updatedList: CurriculumSession[] = [];

      const nextSessions = data.sessions.map((s) => {
        const mv = moveMap.get(s.id);
        if (!mv) return s;
        let dayLabel = mv.newDate;
        try {
          dayLabel = format(parseISO(mv.newDate), "EEEE, MMM d, yyyy");
        } catch {
          // ignore
        }
        const upd: CurriculumSession = {
          ...s,
          date: mv.newDate,
          dayLabel,
          weekNumber: mv.newWeekNumber,
          updatedAt: now,
        };
        updatedList.push(upd);
        return upd;
      });

      if (updatedList.length > 0) {
        await db.sessions.bulkPut(updatedList);
        setData((prev) => ({ ...prev, sessions: nextSessions }));
        toast.success(`Rescheduled ${updatedList.length} missed session(s).`);
      }
    },
    [data.sessions]
  );

  // Topics & Subtopics
  const addTopic = useCallback(
    async (sessionId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const db = getDb();
      const existing = data.topics.filter((t) => t.sessionId === sessionId);
      const item: TopicItem = {
        id: makeId("topic"),
        sessionId,
        title: trimmed,
        orderIndex: existing.length,
        archived: false,
      };
      await db.topics.put(item);
      setData((prev) => ({ ...prev, topics: [...prev.topics, item] }));
      toast.success("Topic added.");
    },
    [data.topics]
  );

  const updateTopic = useCallback(
    async (topicId: string, title: string) => {
      const db = getDb();
      const existing = data.topics.find((t) => t.id === topicId);
      if (!existing) return;
      const updated = { ...existing, title: title.trim() || existing.title };
      await db.topics.put(updated);
      setData((prev) => ({
        ...prev,
        topics: prev.topics.map((t) => (t.id === topicId ? updated : t)),
      }));
    },
    [data.topics]
  );

  const deleteTopic = useCallback(async (topicId: string) => {
    const db = getDb();
    await db.transaction("rw", [db.topics, db.subtopics], async () => {
      await db.topics.delete(topicId);
      await db.subtopics.where("topicId").equals(topicId).delete();
    });
    setData((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== topicId),
      subtopics: prev.subtopics.filter((st) => st.topicId !== topicId),
    }));
    toast.success("Topic deleted.");
  }, []);

  const reorderTopics = useCallback(
    async (sessionId: string, orderedTopicIds: string[]) => {
      const db = getDb();
      const orderMap = new Map(orderedTopicIds.map((id, idx) => [id, idx]));
      const changed: TopicItem[] = [];
      const nextTopics = data.topics.map((t) => {
        if (t.sessionId !== sessionId || !orderMap.has(t.id)) return t;
        const updated = { ...t, orderIndex: orderMap.get(t.id)! };
        changed.push(updated);
        return updated;
      });
      await db.topics.bulkPut(changed);
      setData((prev) => ({
        ...prev,
        topics: nextTopics.sort((a, b) => a.orderIndex - b.orderIndex),
      }));
    },
    [data.topics]
  );

  const moveTopicToSession = useCallback(
    async (topicId: string, targetSessionId: string) => {
      const db = getDb();
      const topic = data.topics.find((t) => t.id === topicId);
      if (!topic || topic.sessionId === targetSessionId) return;

      const targetTopicCount = data.topics.filter(
        (t) => t.sessionId === targetSessionId
      ).length;
      const updatedTopic: TopicItem = {
        ...topic,
        sessionId: targetSessionId,
        orderIndex: targetTopicCount,
      };
      const updatedSubtopics = data.subtopics
        .filter((st) => st.topicId === topicId)
        .map((st) => ({ ...st, sessionId: targetSessionId }));

      await db.transaction("rw", [db.topics, db.subtopics], async () => {
        await db.topics.put(updatedTopic);
        if (updatedSubtopics.length > 0) {
          await db.subtopics.bulkPut(updatedSubtopics);
        }
      });

      const subMap = new Map(updatedSubtopics.map((s) => [s.id, s]));
      setData((prev) => ({
        ...prev,
        topics: prev.topics.map((t) => (t.id === topicId ? updatedTopic : t)),
        subtopics: prev.subtopics.map((st) => subMap.get(st.id) ?? st),
      }));
      toast.success("Moved topic to target session.");
    },
    [data.topics, data.subtopics]
  );

  const addSubtopic = useCallback(
    async (sessionId: string, topicId: string, title: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const db = getDb();
      const existing = data.subtopics.filter((s) => s.topicId === topicId);
      const item: SubtopicItem = {
        id: makeId("sub"),
        sessionId,
        topicId,
        title: trimmed,
        completed: false,
        understanding: "not_understood",
        orderIndex: existing.length,
        archived: false,
      };
      await db.subtopics.put(item);
      setData((prev) => ({ ...prev, subtopics: [...prev.subtopics, item] }));
      toast.success("Subtopic added.");
    },
    [data.subtopics]
  );

  const toggleSubtopicComplete = useCallback(
    async (subtopicId: string) => {
      const db = getDb();
      const existing = data.subtopics.find((s) => s.id === subtopicId);
      if (!existing) return;
      const nextCompleted = !existing.completed;
      const nextUnderstanding: UnderstandingLevel = nextCompleted
        ? existing.understanding === "not_understood"
          ? "understood"
          : existing.understanding
        : existing.understanding === "understood"
        ? "partially_understood"
        : existing.understanding;

      const updated: SubtopicItem = {
        ...existing,
        completed: nextCompleted,
        understanding: nextUnderstanding,
      };
      await db.subtopics.put(updated);
      setData((prev) => ({
        ...prev,
        subtopics: prev.subtopics.map((s) => (s.id === subtopicId ? updated : s)),
      }));
      // Note: Per Section 11, NEVER auto-mark parent session complete!
    },
    [data.subtopics]
  );

  const updateSubtopic = useCallback(
    async (subtopicId: string, updates: Partial<SubtopicItem>) => {
      const db = getDb();
      const existing = data.subtopics.find((s) => s.id === subtopicId);
      if (!existing) return;
      const updated: SubtopicItem = { ...existing, ...updates };
      await db.subtopics.put(updated);
      setData((prev) => ({
        ...prev,
        subtopics: prev.subtopics.map((s) => (s.id === subtopicId ? updated : s)),
      }));
    },
    [data.subtopics]
  );

  const deleteSubtopic = useCallback(async (subtopicId: string) => {
    const db = getDb();
    await db.subtopics.delete(subtopicId);
    setData((prev) => ({
      ...prev,
      subtopics: prev.subtopics.filter((s) => s.id !== subtopicId),
    }));
  }, []);

  const reorderSubtopics = useCallback(
    async (topicId: string, orderedSubtopicIds: string[]) => {
      const db = getDb();
      const orderMap = new Map(orderedSubtopicIds.map((id, idx) => [id, idx]));
      const changed: SubtopicItem[] = [];
      const nextSubs = data.subtopics.map((st) => {
        if (st.topicId !== topicId || !orderMap.has(st.id)) return st;
        const updated = { ...st, orderIndex: orderMap.get(st.id)! };
        changed.push(updated);
        return updated;
      });
      await db.subtopics.bulkPut(changed);
      setData((prev) => ({
        ...prev,
        subtopics: nextSubs.sort((a, b) => a.orderIndex - b.orderIndex),
      }));
    },
    [data.subtopics]
  );

  // Custom Tasks
  const addCustomTask = useCallback(
    async (input: {
      title: string;
      description?: string;
      technology: string;
      priority: PriorityLevel;
      plannedDate?: string | null;
      estimatedMinutes?: number;
      notes?: string;
    }) => {
      const db = getDb();
      const now = new Date().toISOString();
      const item: CustomTask = {
        id: makeId("ctask"),
        title: input.title,
        description: input.description ?? "",
        technology: input.technology,
        priority: input.priority,
        status: "pending",
        plannedDate: input.plannedDate ?? null,
        estimatedMinutes: input.estimatedMinutes ?? 60,
        notes: input.notes ?? "",
        archived: false,
        orderIndex: data.customTasks.length,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      await db.customTasks.put(item);
      setData((prev) => ({
        ...prev,
        customTasks: [...prev.customTasks, item],
      }));
      toast.success("Custom task added.");
    },
    [data.customTasks.length]
  );

  const updateCustomTask = useCallback(
    async (id: string, updates: Partial<CustomTask>) => {
      const db = getDb();
      const existing = data.customTasks.find((c) => c.id === id);
      if (!existing) return;
      const updated: CustomTask = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      await db.customTasks.put(updated);
      setData((prev) => ({
        ...prev,
        customTasks: prev.customTasks.map((c) => (c.id === id ? updated : c)),
      }));
    },
    [data.customTasks]
  );

  const toggleCustomTaskComplete = useCallback(
    async (id: string) => {
      const existing = data.customTasks.find((c) => c.id === id);
      if (!existing) return;
      const nextStatus: SessionStatus =
        existing.status === "completed" ? "pending" : "completed";
      await updateCustomTask(id, {
        status: nextStatus,
        completedAt:
          nextStatus === "completed" ? new Date().toISOString() : null,
      });
    },
    [data.customTasks, updateCustomTask]
  );

  const deleteCustomTask = useCallback(async (id: string) => {
    const db = getDb();
    await db.customTasks.delete(id);
    setData((prev) => ({
      ...prev,
      customTasks: prev.customTasks.filter((c) => c.id !== id),
    }));
  }, []);

  // Weekly & Monthly Reviews
  const saveWeeklyReview = useCallback(
    async (
      weekNumber: number,
      fields: Omit<WeeklyReview, "id" | "weekNumber" | "updatedAt">
    ) => {
      const db = getDb();
      const id = `week-review-${weekNumber}`;
      const record: WeeklyReview = {
        id,
        weekNumber,
        ...fields,
        updatedAt: new Date().toISOString(),
      };
      await db.weeklyReviews.put(record);
      setData((prev) => {
        const exists = prev.weeklyReviews.some(
          (r) => r.weekNumber === weekNumber
        );
        return {
          ...prev,
          weeklyReviews: exists
            ? prev.weeklyReviews.map((r) =>
                r.weekNumber === weekNumber ? record : r
              )
            : [...prev.weeklyReviews, record],
        };
      });
    },
    []
  );

  const saveMonthlyReview = useCallback(
    async (
      monthKey: MonthlyReview["monthKey"],
      fields: Omit<MonthlyReview, "id" | "monthKey" | "updatedAt">
    ) => {
      const db = getDb();
      const record: MonthlyReview = {
        id: monthKey,
        monthKey,
        ...fields,
        updatedAt: new Date().toISOString(),
      };
      await db.monthlyReviews.put(record);
      setData((prev) => {
        const exists = prev.monthlyReviews.some(
          (r) => r.monthKey === monthKey
        );
        return {
          ...prev,
          monthlyReviews: exists
            ? prev.monthlyReviews.map((r) =>
                r.monthKey === monthKey ? record : r
              )
            : [...prev.monthlyReviews, record],
        };
      });
    },
    []
  );

  // Projects
  const addProject = useCallback(
    async (input: {
      title: string;
      description: string;
      techStack: string[];
      repoUrl?: string;
      deployUrl?: string;
      notes?: string;
      milestones?: string[];
    }) => {
      const db = getDb();
      const now = new Date().toISOString();
      const projectId = makeId("proj");
      const project: Project = {
        id: projectId,
        title: input.title,
        description: input.description,
        status: "planned",
        techStack: input.techStack,
        repoUrl: input.repoUrl ?? "",
        deployUrl: input.deployUrl ?? "",
        notes: input.notes ?? "",
        isCapstone: false,
        createdAt: now,
        updatedAt: now,
      };
      const milestones: ProjectMilestone[] = (
        input.milestones ?? ["Requirements", "Implementation", "Testing", "Deployment"]
      ).map((mTitle, idx) => ({
        id: makeId("ms"),
        projectId,
        title: mTitle,
        completed: false,
        notes: "",
        orderIndex: idx,
        completedAt: null,
      }));
      await db.transaction(
        "rw",
        [db.projects, db.projectMilestones],
        async () => {
          await db.projects.put(project);
          if (milestones.length) await db.projectMilestones.bulkPut(milestones);
        }
      );
      setData((prev) => ({
        ...prev,
        projects: [...prev.projects, project],
        projectMilestones: [...prev.projectMilestones, ...milestones],
      }));
      toast.success("Project added.");
    },
    []
  );

  const updateProject = useCallback(
    async (id: string, updates: Partial<Project>) => {
      const db = getDb();
      const existing = data.projects.find((p) => p.id === id);
      if (!existing) return;
      const updated: Project = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      await db.projects.put(updated);
      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === id ? updated : p)),
      }));
    },
    [data.projects]
  );

  const deleteProject = useCallback(async (id: string) => {
    const db = getDb();
    await db.transaction(
      "rw",
      [db.projects, db.projectMilestones],
      async () => {
        await db.projects.delete(id);
        await db.projectMilestones.where("projectId").equals(id).delete();
      }
    );
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
      projectMilestones: prev.projectMilestones.filter(
        (m) => m.projectId !== id
      ),
    }));
    toast.success("Project deleted.");
  }, []);

  const toggleMilestone = useCallback(
    async (milestoneId: string) => {
      const db = getDb();
      const existing = data.projectMilestones.find((m) => m.id === milestoneId);
      if (!existing) return;
      const nextCompleted = !existing.completed;
      const updated: ProjectMilestone = {
        ...existing,
        completed: nextCompleted,
        completedAt: nextCompleted ? new Date().toISOString() : null,
      };
      await db.projectMilestones.put(updated);
      const nextMilestones = data.projectMilestones.map((m) =>
        m.id === milestoneId ? updated : m
      );

      // Update parent project status cleanly if milestones all done or partially done
      const siblingMilestones = nextMilestones.filter(
        (m) => m.projectId === existing.projectId
      );
      const doneCount = siblingMilestones.filter((m) => m.completed).length;
      const autoStatus: ProjectStatus =
        doneCount === 0
          ? "planned"
          : doneCount === siblingMilestones.length
          ? "completed"
          : "in_progress";
      const parent = data.projects.find((p) => p.id === existing.projectId);
      let nextProjects = data.projects;
      if (parent && parent.status !== autoStatus) {
        const updProj = {
          ...parent,
          status: autoStatus,
          updatedAt: new Date().toISOString(),
        };
        await db.projects.put(updProj);
        nextProjects = data.projects.map((p) =>
          p.id === parent.id ? updProj : p
        );
      }

      const nextAchievements = await refreshAchievementsIfNeeded(
        data.sessions,
        nextProjects,
        nextMilestones,
        data.achievements
      );

      setData((prev) => ({
        ...prev,
        projectMilestones: nextMilestones,
        projects: nextProjects,
        achievements: nextAchievements,
      }));
    },
    [
      data.projectMilestones,
      data.projects,
      data.sessions,
      data.achievements,
      refreshAchievementsIfNeeded,
    ]
  );

  const addMilestone = useCallback(
    async (projectId: string, title: string) => {
      const db = getDb();
      const count = data.projectMilestones.filter(
        (m) => m.projectId === projectId
      ).length;
      const item: ProjectMilestone = {
        id: makeId("ms"),
        projectId,
        title: title.trim(),
        completed: false,
        notes: "",
        orderIndex: count,
        completedAt: null,
      };
      await db.projectMilestones.put(item);
      setData((prev) => ({
        ...prev,
        projectMilestones: [...prev.projectMilestones, item],
      }));
    },
    [data.projectMilestones]
  );

  const deleteMilestone = useCallback(async (milestoneId: string) => {
    const db = getDb();
    await db.projectMilestones.delete(milestoneId);
    setData((prev) => ({
      ...prev,
      projectMilestones: prev.projectMilestones.filter(
        (m) => m.id !== milestoneId
      ),
    }));
  }, []);

  // Resources
  const addResource = useCallback(
    async (input: {
      title: string;
      url: string;
      type: ResourceType;
      technology: string;
      topicTag?: string;
      sessionId?: string | null;
      notes?: string;
    }) => {
      const db = getDb();
      const item: ResourceItem = {
        id: makeId("res"),
        title: input.title,
        url: input.url,
        type: input.type,
        technology: input.technology,
        topicTag: input.topicTag ?? "",
        sessionId: input.sessionId ?? null,
        notes: input.notes ?? "",
        createdAt: new Date().toISOString(),
      };
      await db.resources.put(item);
      setData((prev) => ({ ...prev, resources: [item, ...prev.resources] }));
      toast.success("Resource saved.");
    },
    []
  );

  const deleteResource = useCallback(async (id: string) => {
    const db = getDb();
    await db.resources.delete(id);
    setData((prev) => ({
      ...prev,
      resources: prev.resources.filter((r) => r.id !== id),
    }));
  }, []);

  // Journal
  const saveJournalEntry = useCallback(
    async (
      entry: Omit<JournalEntry, "id" | "createdAt" | "updatedAt"> & {
        id?: string;
      }
    ) => {
      const db = getDb();
      const now = new Date().toISOString();
      const existing = entry.id
        ? data.journalEntries.find((j) => j.id === entry.id)
        : undefined;
      const record: JournalEntry = {
        id: existing?.id ?? makeId("journal"),
        date: entry.date,
        title: entry.title,
        whatLearned: entry.whatLearned,
        whatImplemented: entry.whatImplemented,
        problemsFaced: entry.problemsFaced,
        importantConcepts: entry.importantConcepts,
        interviewQuestions: entry.interviewQuestions,
        nextSteps: entry.nextSteps,
        technology: entry.technology,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await db.journalEntries.put(record);
      setData((prev) => ({
        ...prev,
        journalEntries: existing
          ? prev.journalEntries.map((j) => (j.id === record.id ? record : j))
          : [record, ...prev.journalEntries],
      }));
      toast.success("Study journal entry saved.");
    },
    [data.journalEntries]
  );

  const deleteJournalEntry = useCallback(async (id: string) => {
    const db = getDb();
    await db.journalEntries.delete(id);
    setData((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((j) => j.id !== id),
    }));
  }, []);

  // Revision Queue
  const addToRevisionQueue = useCallback(
    async (input: {
      title: string;
      sourceType: RevisionItem["sourceType"];
      sourceId?: string | null;
      sessionId?: string | null;
      technology: string;
      revisionDate?: string;
      reminderDays?: number;
      confidenceLevel?: 1 | 2 | 3 | 4 | 5;
      notes?: string;
    }) => {
      const db = getDb();
      const todayIso = getTodayIsoInTimezone(data.preferences.timezone);
      const reminderDays = input.reminderDays ?? 3;
      const defaultNext = format(
        addDays(parseISO(todayIso), reminderDays),
        "yyyy-MM-dd"
      );
      const item: RevisionItem = {
        id: makeId("rev"),
        title: input.title,
        sourceType: input.sourceType,
        sourceId: input.sourceId ?? null,
        sessionId: input.sessionId ?? null,
        technology: input.technology,
        revisionDate: input.revisionDate ?? defaultNext,
        reminderDays,
        revisionCount: 0,
        confidenceLevel: input.confidenceLevel ?? 2,
        notes: input.notes ?? "",
        lastRevisedAt: null,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      await db.revisionQueue.put(item);
      setData((prev) => ({
        ...prev,
        revisionQueue: [item, ...prev.revisionQueue],
      }));
      toast.success(`Added "${item.title}" to revision queue.`);
    },
    [data.preferences.timezone]
  );

  const recordRevisionAttempt = useCallback(
    async (
      id: string,
      confidenceLevel: 1 | 2 | 3 | 4 | 5,
      notes: string,
      nextReminderDays?: number
    ) => {
      const db = getDb();
      const existing = data.revisionQueue.find((r) => r.id === id);
      if (!existing) return;
      const todayIso = getTodayIsoInTimezone(data.preferences.timezone);
      const interval = nextReminderDays ?? existing.reminderDays;
      const nextDate = format(
        addDays(parseISO(todayIso), interval),
        "yyyy-MM-dd"
      );
      const updated: RevisionItem = {
        ...existing,
        confidenceLevel,
        notes,
        reminderDays: interval,
        revisionCount: existing.revisionCount + 1,
        lastRevisedAt: new Date().toISOString(),
        revisionDate: nextDate,
      };
      await db.revisionQueue.put(updated);
      setData((prev) => ({
        ...prev,
        revisionQueue: prev.revisionQueue.map((r) => (r.id === id ? updated : r)),
      }));
      toast.success(`Revision logged. Next reminder: ${nextDate}`);
    },
    [data.revisionQueue, data.preferences.timezone]
  );

  const updateRevisionItem = useCallback(
    async (id: string, updates: Partial<RevisionItem>) => {
      const db = getDb();
      const existing = data.revisionQueue.find((r) => r.id === id);
      if (!existing) return;
      const updated = { ...existing, ...updates };
      await db.revisionQueue.put(updated);
      setData((prev) => ({
        ...prev,
        revisionQueue: prev.revisionQueue.map((r) => (r.id === id ? updated : r)),
      }));
    },
    [data.revisionQueue]
  );

  const deleteRevisionItem = useCallback(async (id: string) => {
    const db = getDb();
    await db.revisionQueue.delete(id);
    setData((prev) => ({
      ...prev,
      revisionQueue: prev.revisionQueue.filter((r) => r.id !== id),
    }));
  }, []);

  // RAG Experiments
  const addRagExperiment = useCallback(
    async (exp: Omit<RagExperiment, "id" | "createdAt">) => {
      const db = getDb();
      const record: RagExperiment = {
        ...exp,
        id: makeId("rag"),
        createdAt: new Date().toISOString(),
      };
      await db.ragExperiments.put(record);
      setData((prev) => ({
        ...prev,
        ragExperiments: [record, ...prev.ragExperiments],
      }));
      toast.success("RAG evaluation experiment saved.");
    },
    []
  );

  const updateRagExperiment = useCallback(
    async (id: string, updates: Partial<RagExperiment>) => {
      const db = getDb();
      const existing = data.ragExperiments.find((e) => e.id === id);
      if (!existing) return;
      const updated = { ...existing, ...updates };
      await db.ragExperiments.put(updated);
      setData((prev) => ({
        ...prev,
        ragExperiments: prev.ragExperiments.map((e) =>
          e.id === id ? updated : e
        ),
      }));
    },
    [data.ragExperiments]
  );

  const deleteRagExperiment = useCallback(async (id: string) => {
    const db = getDb();
    await db.ragExperiments.delete(id);
    setData((prev) => ({
      ...prev,
      ragExperiments: prev.ragExperiments.filter((e) => e.id !== id),
    }));
  }, []);

  // Agent Evaluation
  const addAgentEvalCase = useCallback(
    async (item: Omit<AgentEvalCase, "id" | "createdAt">) => {
      const db = getDb();
      const record: AgentEvalCase = {
        ...item,
        id: makeId("ageval"),
        createdAt: new Date().toISOString(),
      };
      await db.agentEvalCases.put(record);
      setData((prev) => ({
        ...prev,
        agentEvalCases: [record, ...prev.agentEvalCases],
      }));
      toast.success("Agent evaluation case saved.");
    },
    []
  );

  const updateAgentEvalCase = useCallback(
    async (id: string, updates: Partial<AgentEvalCase>) => {
      const db = getDb();
      const existing = data.agentEvalCases.find((c) => c.id === id);
      if (!existing) return;
      const updated = { ...existing, ...updates };
      await db.agentEvalCases.put(updated);
      setData((prev) => ({
        ...prev,
        agentEvalCases: prev.agentEvalCases.map((c) =>
          c.id === id ? updated : c
        ),
      }));
    },
    [data.agentEvalCases]
  );

  const deleteAgentEvalCase = useCallback(async (id: string) => {
    const db = getDb();
    await db.agentEvalCases.delete(id);
    setData((prev) => ({
      ...prev,
      agentEvalCases: prev.agentEvalCases.filter((c) => c.id !== id),
    }));
  }, []);

  // Certification
  const updateCertProfile = useCallback(
    async (updates: Partial<CertProfile>) => {
      if (!data.certProfile) return;
      const db = getDb();
      const updated: CertProfile = {
        ...data.certProfile,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      await db.certProfile.put(updated);
      setData((prev) => ({ ...prev, certProfile: updated }));
    },
    [data.certProfile]
  );

  const updateCertDomain = useCallback(
    async (domainId: string, updates: Partial<CertDomain>) => {
      const db = getDb();
      const existing = data.certDomains.find((d) => d.id === domainId);
      if (!existing) return;
      const updated: CertDomain = {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      await db.certDomains.put(updated);
      setData((prev) => ({
        ...prev,
        certDomains: prev.certDomains.map((d) =>
          d.id === domainId ? updated : d
        ),
      }));
    },
    [data.certDomains]
  );

  const addCertAttempt = useCallback(
    async (attempt: Omit<CertAttempt, "id" | "createdAt">) => {
      const db = getDb();
      const record: CertAttempt = {
        ...attempt,
        id: makeId("cert-att"),
        createdAt: new Date().toISOString(),
      };
      await db.certAttempts.put(record);
      setData((prev) => ({
        ...prev,
        certAttempts: [record, ...prev.certAttempts],
      }));
      toast.success("Exam attempt recorded.");
    },
    []
  );

  const deleteCertAttempt = useCallback(async (id: string) => {
    const db = getDb();
    await db.certAttempts.delete(id);
    setData((prev) => ({
      ...prev,
      certAttempts: prev.certAttempts.filter((a) => a.id !== id),
    }));
  }, []);

  // Backup & Reset
  const exportJsonBackup = useCallback(async () => {
    return exportAllTrackerData();
  }, []);

  const importJsonBackup = useCallback(
    async (rawJson: string) => {
      const parsedJson = JSON.parse(rawJson);
      const validated = trackerExportSchema.parse(
        parsedJson
      ) as TrackerExportPayload;
      await importTrackerBackup(validated);
      await reload();
      toast.success("Backup restored successfully.");
    },
    [reload]
  );

  const resetProgress = useCallback(async () => {
    await resetAllProgress();
    await reload();
    toast.success("All progress reset to fresh 101-session curriculum.");
  }, [reload]);

  const checkCloudSync = useCallback(async (overridePasskey?: string) => {
    const key =
      overridePasskey !== undefined ? overridePasskey : syncPasskeyRef.current;
    setCloudSync((prev) => ({ ...prev, status: "checking", error: null }));
    try {
      const res = await fetch("/api/sync", {
        method: "GET",
        headers: key ? { "x-sync-key": key } : {},
        cache: "no-store",
      });
      if (res.status === 401) {
        setCloudSync({
          configured: true,
          requiresPasskey: true,
          status: "locked",
          lastSyncedAt: null,
          cloudUpdatedAt: null,
          error: "Invalid or missing SYNC_PASSKEY.",
        });
        return;
      }
      const json = (await res.json()) as {
        configured?: boolean;
        requiresPasskey?: boolean;
        hasSnapshot?: boolean;
        updatedAt?: string | null;
        payload?: unknown;
        error?: string;
      };
      if (!res.ok) {
        setCloudSync((prev) => ({
          ...prev,
          configured: Boolean(json.configured),
          status: "error",
          error: json.error || "Sync check failed.",
        }));
        return;
      }
      if (!json.configured) {
        setCloudSync({
          configured: false,
          requiresPasskey: false,
          status: "unconfigured",
          lastSyncedAt: null,
          cloudUpdatedAt: null,
          error: null,
        });
        return;
      }

      const raw = await loadAllTrackerData();
      const hasLocalActivity = checkHasUserProgress(raw);
      const storedTs = readStoredCloudTs();
      const cloudIsNewer =
        Boolean(json.updatedAt) && (!storedTs || json.updatedAt! > storedTs);

      // Auto-pull if this device is fresh OR cloud has newer updates from another device
      if (
        json.hasSnapshot &&
        json.payload &&
        (!hasLocalActivity || (Boolean(storedTs) && cloudIsNewer))
      ) {
        const validated = trackerExportSchema.safeParse(json.payload);
        if (validated.success) {
          await importTrackerBackup(validated.data as TrackerExportPayload);
          if (json.updatedAt) writeStoredCloudTs(json.updatedAt);
          skipNextAutoSyncRef.current = true;
          await reload();
          setCloudSync({
            configured: true,
            requiresPasskey: Boolean(json.requiresPasskey),
            status: "synced",
            lastSyncedAt: new Date().toISOString(),
            cloudUpdatedAt: json.updatedAt ?? null,
            error: null,
          });
          toast.success("Synced latest progress from Supabase.");
          return;
        }
      }

      // If this device already had local edits and cloud was empty, upload them automatically
      if (hasLocalActivity && !json.hasSnapshot) {
        const payload = await exportAllTrackerData();
        const upRes = await fetch("/api/sync", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(key ? { "x-sync-key": key } : {}),
          },
          body: JSON.stringify(payload),
        });
        if (upRes.ok) {
          const upJson = (await upRes.json()) as { updatedAt?: string };
          const ts = upJson.updatedAt ?? new Date().toISOString();
          writeStoredCloudTs(ts);
          setCloudSync({
            configured: true,
            requiresPasskey: Boolean(json.requiresPasskey),
            status: "synced",
            lastSyncedAt: ts,
            cloudUpdatedAt: ts,
            error: null,
          });
          toast.success("Uploaded your local progress to Supabase.");
          return;
        }
      }

      setCloudSync((prev) => ({
        ...prev,
        configured: true,
        requiresPasskey: Boolean(json.requiresPasskey),
        status: json.hasSnapshot ? "synced" : "ready",
        cloudUpdatedAt: json.updatedAt ?? prev.cloudUpdatedAt,
        error: null,
      }));
    } catch (err) {
      setCloudSync((prev) => ({
        ...prev,
        status: "error",
        error: err instanceof Error ? err.message : "Network error",
      }));
    }
  }, [reload]);

  const pushToCloud = useCallback(
    async (opts?: { silent?: boolean; overridePasskey?: string }) => {
      const key =
        opts?.overridePasskey !== undefined
          ? opts.overridePasskey
          : syncPasskeyRef.current;
      setCloudSync((prev) => ({ ...prev, status: "syncing", error: null }));
      try {
        const payload = await exportAllTrackerData();
        const res = await fetch("/api/sync", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(key ? { "x-sync-key": key } : {}),
          },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as {
          ok?: boolean;
          configured?: boolean;
          requiresPasskey?: boolean;
          updatedAt?: string;
          error?: string;
        };
        if (res.status === 401) {
          setCloudSync((prev) => ({
            ...prev,
            configured: true,
            requiresPasskey: true,
            status: "locked",
            error: json.error || "Invalid or missing SYNC_PASSKEY.",
          }));
          if (!opts?.silent) toast.error("Invalid or missing sync passkey.");
          return false;
        }
        if (!res.ok) {
          setCloudSync((prev) => ({
            ...prev,
            configured: json.configured ?? prev.configured,
            status: json.configured === false ? "unconfigured" : "error",
            error: json.error || "Failed to push to Supabase.",
          }));
          if (!opts?.silent) {
            toast.error(json.error || "Failed to push to Supabase.");
          }
          return false;
        }
        const nowIso = json.updatedAt ?? new Date().toISOString();
        writeStoredCloudTs(nowIso);
        setCloudSync((prev) => ({
          ...prev,
          configured: true,
          status: "synced",
          lastSyncedAt: nowIso,
          cloudUpdatedAt: nowIso,
          error: null,
        }));
        if (!opts?.silent) toast.success("Synced local progress to Supabase.");
        return true;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to push to Supabase.";
        setCloudSync((prev) => ({ ...prev, status: "error", error: msg }));
        if (!opts?.silent) toast.error(msg);
        return false;
      }
    },
    []
  );

  const pullFromCloud = useCallback(
    async (opts?: { silent?: boolean; overridePasskey?: string }) => {
      const key =
        opts?.overridePasskey !== undefined
          ? opts.overridePasskey
          : syncPasskeyRef.current;
      setCloudSync((prev) => ({ ...prev, status: "syncing", error: null }));
      try {
        const res = await fetch("/api/sync", {
          method: "GET",
          headers: key ? { "x-sync-key": key } : {},
          cache: "no-store",
        });
        if (res.status === 401) {
          setCloudSync((prev) => ({
            ...prev,
            configured: true,
            requiresPasskey: true,
            status: "locked",
            error: "Invalid or missing SYNC_PASSKEY.",
          }));
          if (!opts?.silent) toast.error("Invalid or missing sync passkey.");
          return false;
        }
        const json = (await res.json()) as {
          configured?: boolean;
          hasSnapshot?: boolean;
          updatedAt?: string | null;
          payload?: unknown;
          error?: string;
        };
        if (!res.ok || !json.configured) {
          setCloudSync((prev) => ({
            ...prev,
            configured: Boolean(json.configured),
            status: json.configured === false ? "unconfigured" : "error",
            error: json.error || "Supabase sync is not configured.",
          }));
          if (!opts?.silent) {
            toast.error(json.error || "Supabase sync is not configured.");
          }
          return false;
        }
        if (!json.hasSnapshot || !json.payload) {
          setCloudSync((prev) => ({
            ...prev,
            configured: true,
            status: "ready",
            error: null,
          }));
          if (!opts?.silent) {
            toast.info("No snapshot saved in Supabase yet. Click Push to upload.");
          }
          return false;
        }
        const validated = trackerExportSchema.parse(
          json.payload
        ) as TrackerExportPayload;
        skipNextAutoSyncRef.current = true;
        await importTrackerBackup(validated);
        if (json.updatedAt) writeStoredCloudTs(json.updatedAt);
        await reload();
        setCloudSync((prev) => ({
          ...prev,
          configured: true,
          status: "synced",
          lastSyncedAt: new Date().toISOString(),
          cloudUpdatedAt: json.updatedAt ?? null,
          error: null,
        }));
        if (!opts?.silent) {
          toast.success("Pulled latest progress from Supabase.");
        }
        return true;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to pull from Supabase.";
        setCloudSync((prev) => ({ ...prev, status: "error", error: msg }));
        if (!opts?.silent) toast.error(msg);
        return false;
      }
    },
    [reload]
  );

  // Debounced background auto-sync to Supabase when configured & enabled
  useEffect(() => {
    if (loading) return;
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }
    if (!cloudSync.configured) return;
    if (cloudSync.status === "locked" || cloudSync.status === "unconfigured") {
      return;
    }
    if (data.preferences.autoCloudSync === false) return;

    const handle = setTimeout(() => {
      void pushToCloud({ silent: true });
    }, 1500);
    return () => clearTimeout(handle);
  }, [
    data,
    loading,
    cloudSync.configured,
    cloudSync.status,
    pushToCloud,
  ]);

  // Check for newer updates from another device when returning to the tab
  const lastVisibilityCheckRef = useRef<number>(0);
  useEffect(() => {
    const onFocusOrVisible = () => {
      if (document.visibilityState === "hidden") return;
      if (!cloudSync.configured || cloudSync.status === "locked" || cloudSync.status === "syncing") {
        return;
      }
      const now = Date.now();
      if (now - lastVisibilityCheckRef.current < 10_000) return;
      lastVisibilityCheckRef.current = now;
      void checkCloudSync();
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [cloudSync.configured, cloudSync.status, checkCloudSync]);

  const value: TrackerContextValue = {
    loading,
    data,
    metrics,
    theme,
    toggleTheme,
    reload,
    isQuickAddOpen,
    setQuickAddOpen,
    isSearchOpen,
    setSearchOpen,
    isCloudModalOpen,
    setCloudModalOpen,
    timer,
    openTimer,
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
    deleteStudyLog,
    toggleSessionComplete,
    updateSession,
    addCustomSession,
    archiveSession,
    deleteSession,
    applyCatchUpMoves,
    addTopic,
    updateTopic,
    deleteTopic,
    reorderTopics,
    moveTopicToSession,
    addSubtopic,
    toggleSubtopicComplete,
    updateSubtopic,
    deleteSubtopic,
    reorderSubtopics,
    addCustomTask,
    updateCustomTask,
    toggleCustomTaskComplete,
    deleteCustomTask,
    saveWeeklyReview,
    saveMonthlyReview,
    addProject,
    updateProject,
    deleteProject,
    toggleMilestone,
    addMilestone,
    deleteMilestone,
    addResource,
    deleteResource,
    saveJournalEntry,
    deleteJournalEntry,
    addToRevisionQueue,
    recordRevisionAttempt,
    updateRevisionItem,
    deleteRevisionItem,
    addRagExperiment,
    updateRagExperiment,
    deleteRagExperiment,
    addAgentEvalCase,
    updateAgentEvalCase,
    deleteAgentEvalCase,
    updateCertProfile,
    updateCertDomain,
    addCertAttempt,
    deleteCertAttempt,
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
  };

  return (
    <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>
  );
}

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) {
    throw new Error("useTracker must be used inside <TrackerProvider>");
  }
  return ctx;
}
