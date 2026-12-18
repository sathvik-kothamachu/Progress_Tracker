import Dexie, { type Table } from "dexie";
import type {
  Achievement,
  CertAttempt,
  CertDomain,
  CertProfile,
  CurriculumSession,
  CustomTask,
  JournalEntry,
  LearningPhase,
  LearningWeek,
  MonthlyReview,
  Project,
  ProjectMilestone,
  RagExperiment,
  AgentEvalCase,
  ResourceItem,
  RevisionItem,
  StudyLog,
  SubtopicItem,
  TopicItem,
  TrackerExportPayload,
  UserPreferences,
  WeeklyReview,
} from "@/types/tracker";
import {
  buildDefaultPreferences,
  buildSeedAchievements,
  buildSeedCapstone,
  buildSeedCertification,
  buildSeedCurriculum,
} from "@/lib/curriculum-seed";

export const SCHEMA_VERSION = 1;

export class AgenticTrackerDB extends Dexie {
  learningPhases!: Table<LearningPhase, string>;
  weeks!: Table<LearningWeek, string>;
  sessions!: Table<CurriculumSession, string>;
  topics!: Table<TopicItem, string>;
  subtopics!: Table<SubtopicItem, string>;
  customTasks!: Table<CustomTask, string>;
  studyLogs!: Table<StudyLog, string>;
  weeklyReviews!: Table<WeeklyReview, string>;
  monthlyReviews!: Table<MonthlyReview, string>;
  projects!: Table<Project, string>;
  projectMilestones!: Table<ProjectMilestone, string>;
  resources!: Table<ResourceItem, string>;
  revisionQueue!: Table<RevisionItem, string>;
  ragExperiments!: Table<RagExperiment, string>;
  agentEvalCases!: Table<AgentEvalCase, string>;
  certDomains!: Table<CertDomain, string>;
  certAttempts!: Table<CertAttempt, string>;
  certProfile!: Table<CertProfile, string>;
  journalEntries!: Table<JournalEntry, string>;
  achievements!: Table<Achievement, string>;
  userPreferences!: Table<UserPreferences, string>;

  constructor() {
    super("AgenticAILearningTracker2027");
    this.version(SCHEMA_VERSION).stores({
      learningPhases: "id, phaseNumber, priority",
      weeks: "id, weekNumber, phaseId, monthKey, priority",
      sessions:
        "id, weekNumber, phaseId, date, technology, status, priority, isOfficial, archived, orderIndex",
      topics: "id, sessionId, orderIndex, archived",
      subtopics:
        "id, sessionId, topicId, completed, understanding, orderIndex, archived",
      customTasks: "id, status, priority, technology, plannedDate, archived, orderIndex",
      studyLogs: "id, sessionId, date, source, createdAt",
      weeklyReviews: "id, &weekNumber",
      monthlyReviews: "id, &monthKey",
      projects: "id, status, isCapstone",
      projectMilestones: "id, projectId, orderIndex, completed",
      resources: "id, type, technology, sessionId, createdAt",
      revisionQueue: "id, sourceType, sourceId, sessionId, revisionDate, completed",
      ragExperiments: "id, name, createdAt",
      agentEvalCases: "id, passed, createdAt",
      certDomains: "id, domainNumber",
      certAttempts: "id, date, isOfficialExam",
      certProfile: "id",
      journalEntries: "id, date, technology, createdAt",
      achievements: "id, &badgeKey, unlocked",
      userPreferences: "id",
    });
  }
}

let dbInstance: AgenticTrackerDB | null = null;

export function getDb(): AgenticTrackerDB {
  if (typeof window === "undefined") {
    throw new Error("IndexedDB is only available in the browser.");
  }
  if (!dbInstance) {
    dbInstance = new AgenticTrackerDB();
  }
  return dbInstance;
}

let seedingPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (typeof window === "undefined") return;
  if (seedingPromise) return seedingPromise;

  seedingPromise = (async () => {
    const db = getDb();
    const sessionCount = await db.sessions.count();
    if (sessionCount > 0) {
      // Ensure prefs & achievements exist even if partial
      const prefsCount = await db.userPreferences.count();
      if (prefsCount === 0) {
        await db.userPreferences.put(buildDefaultPreferences());
      }
      return;
    }

    const curriculum = buildSeedCurriculum();
    const capstone = buildSeedCapstone();
    const cert = buildSeedCertification();
    const achievements = buildSeedAchievements();
    const prefs = buildDefaultPreferences();

    await db.transaction(
      "rw",
      [
        db.learningPhases,
        db.weeks,
        db.sessions,
        db.topics,
        db.subtopics,
        db.projects,
        db.projectMilestones,
        db.certProfile,
        db.certDomains,
        db.achievements,
        db.userPreferences,
      ],
      async () => {
        await db.learningPhases.bulkPut(curriculum.phases);
        await db.weeks.bulkPut(curriculum.weeks);
        await db.sessions.bulkPut(curriculum.sessions);
        await db.topics.bulkPut(curriculum.topics);
        await db.subtopics.bulkPut(curriculum.subtopics);
        await db.projects.bulkPut(capstone.projects);
        await db.projectMilestones.bulkPut(capstone.milestones);
        await db.certProfile.put(cert.profile);
        await db.certDomains.bulkPut(cert.domains);
        await db.achievements.bulkPut(achievements);
        await db.userPreferences.put(prefs);
      }
    );
  })();

  try {
    await seedingPromise;
  } finally {
    seedingPromise = null;
  }
}

export async function loadAllTrackerData(): Promise<
  Omit<TrackerExportPayload, "schemaVersion" | "exportedAt" | "appName">
> {
  await ensureSeeded();
  const db = getDb();
  const [
    learningPhases,
    weeks,
    sessions,
    topics,
    subtopics,
    customTasks,
    studyLogs,
    weeklyReviews,
    monthlyReviews,
    projects,
    projectMilestones,
    resources,
    revisionQueue,
    ragExperiments,
    agentEvalCases,
    certDomains,
    certAttempts,
    certProfile,
    journalEntries,
    achievements,
    userPreferences,
  ] = await Promise.all([
    db.learningPhases.orderBy("phaseNumber").toArray(),
    db.weeks.orderBy("weekNumber").toArray(),
    db.sessions.orderBy("orderIndex").toArray(),
    db.topics.orderBy("orderIndex").toArray(),
    db.subtopics.orderBy("orderIndex").toArray(),
    db.customTasks.orderBy("orderIndex").toArray(),
    db.studyLogs.toArray(),
    db.weeklyReviews.toArray(),
    db.monthlyReviews.toArray(),
    db.projects.toArray(),
    db.projectMilestones.orderBy("orderIndex").toArray(),
    db.resources.toArray(),
    db.revisionQueue.toArray(),
    db.ragExperiments.toArray(),
    db.agentEvalCases.toArray(),
    db.certDomains.orderBy("domainNumber").toArray(),
    db.certAttempts.toArray(),
    db.certProfile.toArray(),
    db.journalEntries.toArray(),
    db.achievements.toArray(),
    db.userPreferences.toArray(),
  ]);

  return {
    learningPhases,
    weeks,
    sessions,
    topics,
    subtopics,
    customTasks,
    studyLogs,
    weeklyReviews,
    monthlyReviews,
    projects,
    projectMilestones,
    resources,
    revisionQueue,
    ragExperiments,
    agentEvalCases,
    certDomains,
    certAttempts,
    certProfile,
    journalEntries,
    achievements,
    userPreferences,
  };
}

export async function exportAllTrackerData(): Promise<TrackerExportPayload> {
  const all = await loadAllTrackerData();
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    appName: "Agentic AI Learning Tracker 2027",
    ...all,
  };
}

export async function importTrackerBackup(
  payload: TrackerExportPayload
): Promise<void> {
  const db = getDb();
  await db.transaction(
    "rw",
    [
      db.learningPhases,
      db.weeks,
      db.sessions,
      db.topics,
      db.subtopics,
      db.customTasks,
      db.studyLogs,
      db.weeklyReviews,
      db.monthlyReviews,
      db.projects,
      db.projectMilestones,
      db.resources,
      db.revisionQueue,
      db.ragExperiments,
      db.agentEvalCases,
      db.certDomains,
      db.certAttempts,
      db.certProfile,
      db.journalEntries,
      db.achievements,
      db.userPreferences,
    ],
    async () => {
      await Promise.all([
        db.learningPhases.clear(),
        db.weeks.clear(),
        db.sessions.clear(),
        db.topics.clear(),
        db.subtopics.clear(),
        db.customTasks.clear(),
        db.studyLogs.clear(),
        db.weeklyReviews.clear(),
        db.monthlyReviews.clear(),
        db.projects.clear(),
        db.projectMilestones.clear(),
        db.resources.clear(),
        db.revisionQueue.clear(),
        db.ragExperiments.clear(),
        db.agentEvalCases.clear(),
        db.certDomains.clear(),
        db.certAttempts.clear(),
        db.certProfile.clear(),
        db.journalEntries.clear(),
        db.achievements.clear(),
        db.userPreferences.clear(),
      ]);

      if (payload.learningPhases?.length)
        await db.learningPhases.bulkPut(payload.learningPhases);
      if (payload.weeks?.length) await db.weeks.bulkPut(payload.weeks);
      if (payload.sessions?.length) await db.sessions.bulkPut(payload.sessions);
      if (payload.topics?.length) await db.topics.bulkPut(payload.topics);
      if (payload.subtopics?.length)
        await db.subtopics.bulkPut(payload.subtopics);
      if (payload.customTasks?.length)
        await db.customTasks.bulkPut(payload.customTasks);
      if (payload.studyLogs?.length)
        await db.studyLogs.bulkPut(payload.studyLogs);
      if (payload.weeklyReviews?.length)
        await db.weeklyReviews.bulkPut(payload.weeklyReviews);
      if (payload.monthlyReviews?.length)
        await db.monthlyReviews.bulkPut(payload.monthlyReviews);
      if (payload.projects?.length) await db.projects.bulkPut(payload.projects);
      if (payload.projectMilestones?.length)
        await db.projectMilestones.bulkPut(payload.projectMilestones);
      if (payload.resources?.length)
        await db.resources.bulkPut(payload.resources);
      if (payload.revisionQueue?.length)
        await db.revisionQueue.bulkPut(payload.revisionQueue);
      if (payload.ragExperiments?.length)
        await db.ragExperiments.bulkPut(payload.ragExperiments);
      if (payload.agentEvalCases?.length)
        await db.agentEvalCases.bulkPut(payload.agentEvalCases);
      if (payload.certDomains?.length)
        await db.certDomains.bulkPut(payload.certDomains);
      if (payload.certAttempts?.length)
        await db.certAttempts.bulkPut(payload.certAttempts);
      if (payload.certProfile?.length)
        await db.certProfile.bulkPut(payload.certProfile);
      if (payload.journalEntries?.length)
        await db.journalEntries.bulkPut(payload.journalEntries);
      if (payload.achievements?.length)
        await db.achievements.bulkPut(payload.achievements);
      if (payload.userPreferences?.length)
        await db.userPreferences.bulkPut(payload.userPreferences);
    }
  );
}

export async function resetAllProgress(): Promise<void> {
  const db = getDb();
  await db.transaction(
    "rw",
    [
      db.learningPhases,
      db.weeks,
      db.sessions,
      db.topics,
      db.subtopics,
      db.customTasks,
      db.studyLogs,
      db.weeklyReviews,
      db.monthlyReviews,
      db.projects,
      db.projectMilestones,
      db.resources,
      db.revisionQueue,
      db.ragExperiments,
      db.agentEvalCases,
      db.certDomains,
      db.certAttempts,
      db.certProfile,
      db.journalEntries,
      db.achievements,
      db.userPreferences,
    ],
    async () => {
      await Promise.all([
        db.learningPhases.clear(),
        db.weeks.clear(),
        db.sessions.clear(),
        db.topics.clear(),
        db.subtopics.clear(),
        db.customTasks.clear(),
        db.studyLogs.clear(),
        db.weeklyReviews.clear(),
        db.monthlyReviews.clear(),
        db.projects.clear(),
        db.projectMilestones.clear(),
        db.resources.clear(),
        db.revisionQueue.clear(),
        db.ragExperiments.clear(),
        db.agentEvalCases.clear(),
        db.certDomains.clear(),
        db.certAttempts.clear(),
        db.certProfile.clear(),
        db.journalEntries.clear(),
        db.achievements.clear(),
        db.userPreferences.clear(),
      ]);
    }
  );
  await ensureSeeded();
}
