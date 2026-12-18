export type SessionStatus = "pending" | "in_progress" | "completed" | "blocked";

export type PriorityLevel = "very_high" | "high" | "supporting";

export type UnderstandingLevel =
  | "not_understood"
  | "needs_revision"
  | "partially_understood"
  | "understood";

export type StudyMode = "25m" | "50m" | "60m" | "90m" | "custom" | "manual";

export type StudySource = "timer" | "manual" | "cyient_office";

export type ProjectStatus = "planned" | "in_progress" | "completed";

export type ResourceType =
  | "documentation"
  | "youtube"
  | "github"
  | "paper"
  | "course"
  | "blog"
  | "interview";

export type CertReadinessStatus =
  | "not_started"
  | "in_progress"
  | "mock_testing"
  | "ready"
  | "passed";

export type DomainReadinessStatus =
  | "not_started"
  | "studying"
  | "practicing"
  | "ready";

export const TECHNOLOGY_OPTIONS = [
  "RAG Engineering",
  "Advanced RAG",
  "RAG Evaluation & AI Evaluation",
  "Agentic AI",
  "LangGraph",
  "Agent Evaluation & AI Security",
  "Python for AI",
  "LLM Engineering",
  "Prompt Engineering",
  "LangChain",
  "MCP",
  "Agent Skills",
  "DeepAgents",
  "Git & GitHub",
  "Fine-Tuning & LoRA/QLoRA",
  "AWS / Azure",
  "Docker & FastAPI",
  "Claude Certification",
  "Capstone",
] as const;

export type TechnologyName = (typeof TECHNOLOGY_OPTIONS)[number] | string;

export const TECHNOLOGY_PRIORITY_MAP: Record<string, PriorityLevel> = {
  "RAG Engineering": "very_high",
  "Advanced RAG": "very_high",
  "RAG Evaluation & AI Evaluation": "very_high",
  "Agentic AI": "very_high",
  LangGraph: "very_high",
  "Agent Evaluation & AI Security": "very_high",
  Capstone: "very_high",
  "Python for AI": "high",
  "LLM Engineering": "high",
  "Prompt Engineering": "high",
  LangChain: "high",
  MCP: "high",
  "Agent Skills": "high",
  DeepAgents: "supporting",
  "Git & GitHub": "supporting",
  "Fine-Tuning & LoRA/QLoRA": "supporting",
  "AWS / Azure": "supporting",
  "Docker & FastAPI": "supporting",
  "Claude Certification": "supporting",
};

export interface ResourceLink {
  id: string;
  title: string;
  url: string;
  type: ResourceType;
}

export interface LearningPhase {
  id: string;
  phaseNumber: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  priority: PriorityLevel;
}

export interface LearningWeek {
  id: string;
  weekNumber: number;
  phaseId: string;
  title: string;
  focusTechnology: string;
  rangeLabel: string;
  startDate: string;
  endDate: string;
  monthKey: "2027-01" | "2027-02" | "2027-03" | "2027-04";
  priority: PriorityLevel;
  targetHours: number;
}

export interface CurriculumSession {
  id: string;
  weekNumber: number;
  phaseId: string;
  date: string; // YYYY-MM-DD
  dayLabel: string; // e.g., "Monday, Jan 4, 2027"
  title: string;
  description: string;
  technology: string;
  priority: PriorityLevel;
  estimatedMinutes: number;
  practicalExercise: string;
  status: SessionStatus;
  completedAt: string | null;
  notes: string;
  resourceLinks: ResourceLink[];
  isOfficial: boolean; // true for the 101 PDF sessions, false for user-added sessions
  archived: boolean;
  orderIndex: number;
  updatedAt: string;
}

export interface TopicItem {
  id: string;
  sessionId: string;
  title: string;
  orderIndex: number;
  archived: boolean;
}

export interface SubtopicItem {
  id: string;
  sessionId: string;
  topicId: string;
  title: string;
  completed: boolean;
  understanding: UnderstandingLevel;
  orderIndex: number;
  archived: boolean;
}

export interface CustomTask {
  id: string;
  title: string;
  description: string;
  technology: string;
  priority: PriorityLevel;
  status: SessionStatus;
  plannedDate: string | null;
  estimatedMinutes: number;
  notes: string;
  archived: boolean;
  orderIndex: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudyLog {
  id: string;
  sessionId: string | null;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  mode: StudyMode;
  source: StudySource;
  notes: string;
  createdAt: string;
}

export interface WeeklyReview {
  id: string;
  weekNumber: number;
  whatLearned: string;
  whatImplemented: string;
  conceptsUnderstood: string;
  difficultConcepts: string;
  whatToRevise: string;
  nextWeekGoal: string;
  updatedAt: string;
}

export interface MonthlyReview {
  id: string; // YYYY-MM
  monthKey: "2027-01" | "2027-02" | "2027-03" | "2027-04";
  reflection: string;
  highlights: string;
  improvements: string;
  updatedAt: string;
}

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  completed: boolean;
  notes: string;
  orderIndex: number;
  completedAt: string | null;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  techStack: string[];
  repoUrl: string;
  deployUrl: string;
  notes: string;
  isCapstone: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  url: string;
  type: ResourceType;
  technology: string;
  topicTag: string;
  sessionId: string | null;
  notes: string;
  createdAt: string;
}

export interface RevisionItem {
  id: string;
  title: string;
  sourceType: "subtopic" | "topic" | "session" | "custom";
  sourceId: string | null;
  sessionId: string | null;
  technology: string;
  revisionDate: string; // YYYY-MM-DD next/scheduled
  reminderDays: number;
  revisionCount: number;
  confidenceLevel: 1 | 2 | 3 | 4 | 5;
  notes: string;
  lastRevisedAt: string | null;
  completed: boolean;
  createdAt: string;
}

export interface RagExperiment {
  id: string;
  name: string;
  dataset: string;
  embeddingModel: string;
  chunkingStrategy: string;
  chunkSize: number;
  overlap: number;
  retrievalMethod: string;
  topK: number;
  reranker: string;
  faithfulness: number; // 0..1
  answerRelevancy: number; // 0..1
  contextPrecision: number; // 0..1
  contextRecall: number; // 0..1
  latencyMs: number;
  costUsd: number;
  notes: string;
  createdAt: string;
}

export interface AgentEvalCase {
  id: string;
  testCase: string;
  expectedBehaviour: string;
  actualBehaviour: string;
  toolCallsMade: string;
  passed: boolean;
  evaluationScore: number; // 0..100
  taskSuccess: boolean;
  goalCompletion: boolean;
  toolSelectionAccuracy: number; // 0..100
  toolCallAccuracy: number; // 0..100
  toolArgumentCorrectness: number; // 0..100
  trajectoryQuality: number; // 0..100
  planningQuality: number; // 0..100
  workflowCorrectness: number; // 0..100
  errorRecovery: boolean;
  humanApprovalUsed: boolean;
  completionTimeSec: number;
  errorDetails: string;
  notes: string;
  createdAt: string;
}

export interface CertDomainTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface CertDomain {
  id: string;
  domainNumber: number;
  title: string;
  description: string;
  weightPercentage: number;
  readinessStatus: DomainReadinessStatus;
  notes: string;
  tasks: CertDomainTask[];
  resources: ResourceLink[];
  updatedAt: string;
}

export interface CertAttempt {
  id: string;
  name: string;
  date: string;
  scorePercentage: number;
  passed: boolean;
  isOfficialExam: boolean;
  notes: string;
  createdAt: string;
}

export interface CertProfile {
  id: string;
  examTitle: string;
  targetDate: string;
  actualDate: string | null;
  examResult: string;
  readinessStatus: CertReadinessStatus;
  passingScore: number;
  generalNotes: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  whatLearned: string;
  whatImplemented: string;
  problemsFaced: string;
  importantConcepts: string;
  interviewQuestions: string;
  nextSteps: string;
  technology: string;
  createdAt: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  badgeKey: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface UserPreferences {
  id: string;
  theme: "dark" | "light";
  dailyGoalMinutes: number;
  weeklyGoalHours: number;
  startDate: string;
  endDate: string;
  timezone: string;
  restDay: string;
  activeDayMinMinutes: number;
  reminderEnabled: boolean;
  reminderTime: string;
  targetRole: string;
  autoCloudSync?: boolean;
  schemaVersion: number;
  updatedAt: string;
}

export interface TrackerExportPayload {
  schemaVersion: number;
  exportedAt: string;
  appName: string;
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
  certProfile: CertProfile[];
  journalEntries: JournalEntry[];
  achievements: Achievement[];
  userPreferences: UserPreferences[];
}
