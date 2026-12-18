"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TechBadge } from "@/components/shared/priority-tech-badges";
import { cn } from "@/lib/utils";
import { TECHNOLOGY_OPTIONS, type UnderstandingLevel } from "@/types/tracker";

export function RevisionView() {
  const {
    data,
    metrics,
    updateSubtopic,
    addToRevisionQueue,
    recordRevisionAttempt,
    updateRevisionItem,
    deleteRevisionItem,
  } = useTracker();

  const [understandingFilter, setUnderstandingFilter] = useState<
    "weak" | UnderstandingLevel
  >("weak");
  const [newTitle, setNewTitle] = useState("");
  const [newTech, setNewTech] = useState<string>("RAG Evaluation & AI Evaluation");
  const [newDays, setNewDays] = useState("3");
  const [newNotes, setNewNotes] = useState("");

  const [reviewDrafts, setReviewDrafts] = useState<
    Record<
      string,
      { confidence: 1 | 2 | 3 | 4 | 5; days: string; notes: string }
    >
  >({});

  const sessionMap = useMemo(
    () => new Map(data.sessions.map((s) => [s.id, s])),
    [data.sessions]
  );

  const weakSubtopics = useMemo(() => {
    const activeSessionIds = new Set(
      data.sessions.filter((s) => !s.archived).map((s) => s.id)
    );
    return data.subtopics
      .filter((st) => !st.archived && activeSessionIds.has(st.sessionId))
      .filter((st) => {
        if (understandingFilter === "weak") {
          return (
            st.understanding === "needs_revision" ||
            st.understanding === "partially_understood"
          );
        }
        return st.understanding === understandingFilter;
      });
  }, [data.subtopics, data.sessions, understandingFilter]);

  async function handleAddRevision(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await addToRevisionQueue({
      title: newTitle.trim(),
      sourceType: "custom",
      technology: newTech,
      reminderDays: Math.max(1, Number(newDays) || 3),
      notes: newNotes.trim(),
    });
    setNewTitle("");
    setNewNotes("");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#e6bd68]">
          Retention & Mastery
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
          Weak Topics & Revision Queue
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Flag concepts that need reinforcement, schedule spaced revision
          reminders, and track your confidence level over time.
        </p>
      </div>

      {/* Revision Queue Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4 text-[#78a9ff]" />
            Revision Queue ({data.revisionQueue.filter((r) => !r.completed).length}{" "}
            active · {metrics.dueRevisionsCount} due by {metrics.todayIso})
          </CardTitle>
          <CardDescription>
            Log each revision pass to increment revision count, update
            confidence (1–5), and schedule the next reminder
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={handleAddRevision}
            className="grid grid-cols-1 sm:grid-cols-5 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3"
          >
            <Input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Concept or topic to revise..."
              className="sm:col-span-2"
            />
            <Select
              value={newTech}
              onChange={(e) => setNewTech(e.target.value)}
            >
              {TECHNOLOGY_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
            <Input
              type="number"
              min={1}
              max={60}
              value={newDays}
              onChange={(e) => setNewDays(e.target.value)}
              placeholder="Remind in days"
              title="Reminder interval (days)"
            />
            <Button type="submit">
              <Plus className="h-4 w-4" /> Queue
            </Button>
          </form>

          {data.revisionQueue.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              Your revision queue is empty. Click &ldquo;+Revise&rdquo; on any
              subtopic or add a concept above.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.revisionQueue.map((item) => {
                const isDue = !item.completed && item.revisionDate <= metrics.todayIso;
                const draft = reviewDrafts[item.id] ?? {
                  confidence: item.confidenceLevel,
                  days: String(item.reminderDays),
                  notes: item.notes,
                };

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "rounded-xl border p-3.5 space-y-2.5 text-xs",
                      item.completed
                        ? "border-[#45c49a]/40 bg-[#45c49a]/8 opacity-80"
                        : isDue
                        ? "border-[#e6bd68]/50 bg-[#e6bd68]/8"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[var(--text-primary)]">
                          {item.title}
                        </span>
                        <TechBadge technology={item.technology} />
                        {isDue && (
                          <span className="rounded-full border border-[#e6bd68]/50 bg-[#e6bd68]/15 px-2 py-0.5 text-[10px] font-bold text-[#b45309] dark:text-[#e6bd68]">
                            DUE NOW
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-secondary)]">
                        <span>Next: {item.revisionDate}</span>
                        <span>Count: {item.revisionCount}</span>
                        <span>Conf: {item.confidenceLevel}/5</span>
                        <button
                          type="button"
                          onClick={() =>
                            void updateRevisionItem(item.id, {
                              completed: !item.completed,
                            })
                          }
                          className="text-[#45c49a] hover:underline cursor-pointer"
                        >
                          {item.completed ? "Reopen" : "Mark Mastered"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteRevisionItem(item.id)}
                          className="text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <Select
                        value={String(draft.confidence)}
                        onChange={(e) =>
                          setReviewDrafts((p) => ({
                            ...p,
                            [item.id]: {
                              ...draft,
                              confidence: Number(e.target.value) as
                                | 1
                                | 2
                                | 3
                                | 4
                                | 5,
                            },
                          }))
                        }
                        className="h-8 text-xs"
                      >
                        <option value="1">Confidence 1 / 5</option>
                        <option value="2">Confidence 2 / 5</option>
                        <option value="3">Confidence 3 / 5</option>
                        <option value="4">Confidence 4 / 5</option>
                        <option value="5">Confidence 5 / 5</option>
                      </Select>
                      <Input
                        type="number"
                        min={1}
                        max={60}
                        value={draft.days}
                        onChange={(e) =>
                          setReviewDrafts((p) => ({
                            ...p,
                            [item.id]: { ...draft, days: e.target.value },
                          }))
                        }
                        placeholder="Next reminder (days)"
                        className="h-8 text-xs"
                      />
                      <Input
                        value={draft.notes}
                        onChange={(e) =>
                          setReviewDrafts((p) => ({
                            ...p,
                            [item.id]: { ...draft, notes: e.target.value },
                          }))
                        }
                        placeholder="Revision notes..."
                        className="h-8 text-xs"
                      />
                      <Button
                        size="sm"
                        variant="success"
                        className="h-8 text-xs"
                        onClick={() =>
                          void recordRevisionAttempt(
                            item.id,
                            draft.confidence,
                            draft.notes,
                            Math.max(1, Number(draft.days) || 3)
                          )
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Log Revision
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weak Topic Tracker */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-[#f18b8b]" />
                Weak Subtopics & Understanding Tracker
              </CardTitle>
              <CardDescription>
                Mark subtopics inside any Daily Session Card as Needs Revision,
                Partially Understood, or Understood
              </CardDescription>
            </div>

            <Select
              value={understandingFilter}
              onChange={(e) =>
                setUnderstandingFilter(
                  e.target.value as "weak" | UnderstandingLevel
                )
              }
              className="w-auto text-xs"
            >
              <option value="weak">Needs Revision & Partial</option>
              <option value="needs_revision">Needs Revision Only</option>
              <option value="partially_understood">Partially Understood</option>
              <option value="not_understood">Not Understood (Unstudied)</option>
              <option value="understood">Understood</option>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {weakSubtopics.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              No subtopics match this understanding filter yet.
            </p>
          ) : (
            weakSubtopics.slice(0, 60).map((st) => {
              const parent = sessionMap.get(st.sessionId);
              return (
                <div
                  key={st.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {st.title}
                    </span>
                    {parent && (
                      <span className="ml-2 text-[var(--text-muted)]">
                        · W{parent.weekNumber} ({parent.title})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {parent && <TechBadge technology={parent.technology} />}
                    <Select
                      value={st.understanding}
                      onChange={(e) =>
                        void updateSubtopic(st.id, {
                          understanding: e.target.value as UnderstandingLevel,
                        })
                      }
                      className="h-7 w-auto text-[11px]"
                    >
                      <option value="not_understood">Not Understood</option>
                      <option value="needs_revision">Needs Revision</option>
                      <option value="partially_understood">
                        Partially Understood
                      </option>
                      <option value="understood">Understood</option>
                    </Select>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-7 text-[11px]"
                      onClick={() =>
                        void addToRevisionQueue({
                          title: st.title,
                          sourceType: "subtopic",
                          sourceId: st.id,
                          sessionId: st.sessionId,
                          technology: parent?.technology ?? "General",
                        })
                      }
                    >
                      + Revision Queue
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
