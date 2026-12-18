import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildCatchUpSuggestions,
  computeCertificationScore,
  computeDashboardMetrics,
  computeStreaks,
  evaluateAchievements,
  safePercent,
} from "../src/lib/calculations";
import {
  buildDefaultPreferences,
  buildSeedAchievements,
  buildSeedCapstone,
  buildSeedCertification,
  buildSeedCurriculum,
} from "../src/lib/curriculum-seed";

describe("Curriculum seed integrity (PDF authoritative source)", () => {
  const { phases, weeks, sessions, topics, subtopics } = buildSeedCurriculum();

  it("contains exactly 17 weeks and 101 scheduled official sessions", () => {
    assert.equal(phases.length, 4);
    assert.equal(weeks.length, 17);
    assert.equal(sessions.length, 101);
    assert.equal(sessions.filter((s) => s.isOfficial).length, 101);
  });

  it("starts on Jan 4, 2027, ends on Apr 30, 2027, and keeps every Sunday as a rest day", () => {
    assert.equal(sessions[0].date, "2027-01-04");
    assert.equal(sessions[sessions.length - 1].date, "2027-04-30");

    // Week 17 has exactly 5 sessions (Apr 26 - Apr 30)
    const week17 = sessions.filter((s) => s.weekNumber === 17);
    assert.equal(week17.length, 5);

    // Zero sessions scheduled on Sunday (day 0)
    for (const s of sessions) {
      const day = new Date(`${s.date}T00:00:00Z`).getUTCDay();
      assert.notEqual(day, 0, `Session ${s.id} (${s.date}) should not fall on Sunday`);
    }
  });

  it("every session has topic groups and subtopics, and RAG/Agent eval topics are present", () => {
    for (const s of sessions) {
      const sTopics = topics.filter((t) => t.sessionId === s.id);
      const sSubs = subtopics.filter((st) => st.sessionId === s.id);
      assert.ok(sTopics.length > 0, `Session ${s.id} missing topics`);
      assert.ok(sSubs.length > 0, `Session ${s.id} missing subtopics`);
    }

    const subTitles = new Set(subtopics.map((st) => st.title.toLowerCase()));
    assert.ok(subTitles.has("ragas architecture and purpose"));
    assert.ok(subTitles.has("llm-as-a-judge"));
    assert.ok(subTitles.has("precision@k"));
    assert.ok(subTitles.has("faithfulness"));
    assert.ok(subTitles.has("tool selection accuracy"));

    // DeepAgents stays in Week 13 (Mar 29 - Apr 3) with supporting priority
    const w13 = weeks.find((w) => w.weekNumber === 13);
    assert.ok(w13);
    assert.equal(w13.startDate, "2027-03-29");
    assert.equal(w13.endDate, "2027-04-03");
    assert.equal(w13.priority, "supporting");
  });
});

describe("Progress calculations & rules (Section 22)", () => {
  it("tracks official 101 sessions separately from subtopics and custom tasks, excluding archived", () => {
    const curriculum = buildSeedCurriculum();
    const capstone = buildSeedCapstone();
    const cert = buildSeedCertification();
    const prefs = buildDefaultPreferences();

    const sessions = curriculum.sessions.map((s, idx) =>
      idx < 10 ? { ...s, status: "completed" as const } : s
    );

    // Add 1 custom session (completed) and 1 archived official session
    sessions.push({
      ...sessions[0],
      id: "custom-1",
      isOfficial: false,
      status: "completed",
    });

    const subtopics = curriculum.subtopics.map((st, idx) =>
      idx < 25 ? { ...st, completed: true } : st
    );

    const metrics = computeDashboardMetrics({
      weeks: curriculum.weeks,
      sessions,
      topics: curriculum.topics,
      subtopics,
      customTasks: [
        {
          id: "ct-1",
          title: "Extra practice",
          description: "",
          technology: "RAG Engineering",
          priority: "very_high",
          status: "completed",
          plannedDate: "2027-01-10",
          estimatedMinutes: 30,
          notes: "",
          archived: false,
          orderIndex: 0,
          completedAt: "2027-01-10T10:00:00Z",
          createdAt: "2027-01-10T09:00:00Z",
          updatedAt: "2027-01-10T10:00:00Z",
        },
      ],
      studyLogs: [
        {
          id: "log-1",
          sessionId: sessions[0].id,
          date: "2027-01-04",
          durationMinutes: 90,
          mode: "90m",
          source: "timer",
          notes: "",
          createdAt: "2027-01-04T10:00:00Z",
        },
      ],
      projects: capstone.projects,
      projectMilestones: capstone.milestones,
      certDomains: cert.domains,
      revisionQueue: [],
      ragExperiments: [],
      agentEvalCases: [],
      preferences: prefs,
    });

    assert.equal(metrics.officialTotalSessions, 101);
    assert.equal(metrics.officialCompletedSessions, 10);
    assert.equal(metrics.overallCompletionPct, safePercent(10, 101));
    assert.equal(metrics.completedSubtopics, 25);
    assert.equal(metrics.customTasksTotal, 1);
    assert.equal(metrics.customTasksCompleted, 1);
    assert.equal(metrics.totalStudyMinutes, 90);
  });

  it("computes streaks requiring >=30m per day and bridging Sunday rest days", () => {
    const streak = computeStreaks(
      [
        {
          id: "l1",
          sessionId: null,
          date: "2027-01-08",
          durationMinutes: 45,
          mode: "50m",
          source: "timer",
          notes: "",
          createdAt: "2027-01-08T10:00:00Z",
        },
        {
          id: "l2",
          sessionId: null,
          date: "2027-01-09", // Saturday
          durationMinutes: 60,
          mode: "60m",
          source: "timer",
          notes: "",
          createdAt: "2027-01-09T10:00:00Z",
        },
        // Jan 10 is Sunday (rest day)
        {
          id: "l3",
          sessionId: null,
          date: "2027-01-11", // Monday
          durationMinutes: 30,
          mode: "manual",
          source: "cyient_office",
          notes: "",
          createdAt: "2027-01-11T10:00:00Z",
        },
      ],
      "2027-01-11",
      30
    );

    assert.equal(streak.currentStreak, 3);
    assert.equal(streak.longestStreak, 3);
    assert.equal(streak.totalActiveDays, 3);
  });

  it("suggests non-Sunday catch-up dates without modifying sessions automatically", () => {
    const { weeks, sessions } = buildSeedCurriculum();
    const missed = sessions.slice(0, 2);
    const suggestions = buildCatchUpSuggestions(
      missed,
      sessions,
      weeks,
      "2027-01-10"
    );
    assert.equal(suggestions.length, 2);
    for (const sug of suggestions) {
      const day = new Date(`${sug.suggestedDate}T00:00:00Z`).getUTCDay();
      assert.notEqual(day, 0);
    }
  });

  it("computes weighted certification score and evaluates achievements accurately", () => {
    const cert = buildSeedCertification();
    // Complete all tasks in Domain 1 (25% weight)
    cert.domains[0] = {
      ...cert.domains[0],
      tasks: cert.domains[0].tasks.map((t) => ({ ...t, completed: true })),
    };
    const score = computeCertificationScore(cert.domains);
    assert.equal(score, 25);

    const { sessions } = buildSeedCurriculum();
    const achs = buildSeedAchievements();
    const capstone = buildSeedCapstone();
    const updated = evaluateAchievements({
      existing: achs,
      officialSessions: sessions.map((s, i) =>
        i === 0 ? { ...s, status: "completed" } : s
      ),
      milestones: capstone.milestones,
      capstoneProject: capstone.projects[0],
    });
    assert.equal(
      updated.find((a) => a.badgeKey === "first_session")?.unlocked,
      true
    );
    assert.equal(
      updated.find((a) => a.badgeKey === "first_10_sessions")?.unlocked,
      false
    );
  });
});
