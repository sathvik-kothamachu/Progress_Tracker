"use client";

import React, { useState } from "react";
import {
  Award,
  Check,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { safePercent } from "@/lib/calculations";
import { cn } from "@/lib/utils";
import type {
  CertReadinessStatus,
  DomainReadinessStatus,
} from "@/types/tracker";

export function CertificationView() {
  const {
    data,
    metrics,
    updateCertProfile,
    updateCertDomain,
    addCertAttempt,
    deleteCertAttempt,
  } = useTracker();

  const profile = data.certProfile;

  const [editingDomainId, setEditingDomainId] = useState<string | null>(null);
  const [domTitle, setDomTitle] = useState("");
  const [domWeight, setDomWeight] = useState("20");
  const [domDesc, setDomDesc] = useState("");

  const [newTaskDrafts, setNewTaskDrafts] = useState<Record<string, string>>(
    {}
  );
  const [resTitleDrafts, setResTitleDrafts] = useState<Record<string, string>>(
    {}
  );
  const [resUrlDrafts, setResUrlDrafts] = useState<Record<string, string>>({});

  // Mock exam attempt form
  const [attemptName, setAttemptName] = useState("");
  const [attemptDate, setAttemptDate] = useState(metrics.todayIso);
  const [attemptScore, setAttemptScore] = useState("75");
  const [attemptOfficial, setAttemptOfficial] = useState(false);
  const [attemptNotes, setAttemptNotes] = useState("");

  const totalWeight = data.certDomains.reduce(
    (sum, d) => sum + (Number(d.weightPercentage) || 0),
    0
  );

  async function handleAddAttempt(e: React.FormEvent) {
    e.preventDefault();
    if (!attemptName.trim()) return;
    const score = Math.min(100, Math.max(0, Number(attemptScore) || 0));
    await addCertAttempt({
      name: attemptName.trim(),
      date: attemptDate || metrics.todayIso,
      scorePercentage: score,
      passed: score >= 72,
      isOfficialExam: attemptOfficial,
      notes: attemptNotes.trim(),
    });
    setAttemptName("");
    setAttemptNotes("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#e6bd68]">
            Supporting Priority · Exam Preparation
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            {profile?.examTitle ?? "Claude Certified Architect – Foundations"}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Editable syllabus weights, domain checklists, official resources,
            mock exam scores, and target exam tracking.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-right">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Weighted Readiness
          </div>
          <div className="font-mono text-2xl font-extrabold text-[#45c49a]">
            {metrics.certWeightedScore}%
          </div>
        </div>
      </div>

      {/* Exam Target & Results Card */}
      {profile && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#e6bd68]" />
              Examination Target & Status
            </CardTitle>
            <CardDescription>
              All exam metadata and syllabus weights are editable so you can
              align with the latest official Anthropic exam blueprint
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Target Exam Date</span>
                <Input
                  type="date"
                  value={profile.targetDate}
                  onChange={(e) =>
                    void updateCertProfile({ targetDate: e.target.value })
                  }
                />
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Actual Exam Date</span>
                <Input
                  type="date"
                  value={profile.actualDate ?? ""}
                  onChange={(e) =>
                    void updateCertProfile({
                      actualDate: e.target.value || null,
                    })
                  }
                />
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Readiness Status</span>
                <Select
                  value={profile.readinessStatus}
                  onChange={(e) =>
                    void updateCertProfile({
                      readinessStatus: e.target.value as CertReadinessStatus,
                    })
                  }
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="mock_testing">Mock Testing</option>
                  <option value="ready">Exam Ready</option>
                  <option value="passed">Passed</option>
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Exam Result / Score</span>
                <Input
                  value={profile.examResult}
                  onChange={(e) =>
                    void updateCertProfile({ examResult: e.target.value })
                  }
                  placeholder="e.g. Passed (840/1000)"
                />
              </label>
            </div>
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Preparation Notes</span>
              <Textarea
                rows={2}
                value={profile.generalNotes}
                onChange={(e) =>
                  void updateCertProfile({ generalNotes: e.target.value })
                }
              />
            </label>
            <p className="text-[11px] text-[var(--text-muted)]">
              Current sum of domain weights:{" "}
              <span
                className={cn(
                  "font-mono font-bold",
                  totalWeight === 100 ? "text-[#45c49a]" : "text-[#e6bd68]"
                )}
              >
                {totalWeight}%
              </span>
            </p>
          </CardContent>
        </Card>
      )}

      {/* 5 Domains */}
      <div className="space-y-4">
        {data.certDomains.map((dom) => {
          const done = dom.tasks.filter((t) => t.completed).length;
          const pct = safePercent(done, dom.tasks.length);
          const isEditing = editingDomainId === dom.id;

          return (
            <Card key={dom.id}>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#78a9ff]/35 bg-[#78a9ff]/12 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#78a9ff]">
                        Domain {dom.domainNumber}
                      </span>
                      <span className="font-mono text-xs text-[#e6bd68] font-semibold">
                        Weight: {dom.weightPercentage}%
                      </span>
                      <Select
                        value={dom.readinessStatus}
                        onChange={(e) =>
                          void updateCertDomain(dom.id, {
                            readinessStatus: e.target
                              .value as DomainReadinessStatus,
                          })
                        }
                        className="h-7 w-auto text-xs"
                      >
                        <option value="not_started">Not Started</option>
                        <option value="studying">Studying</option>
                        <option value="practicing">Practicing</option>
                        <option value="ready">Ready</option>
                      </Select>
                    </div>
                    <CardTitle>{dom.title}</CardTitle>
                    <CardDescription>{dom.description}</CardDescription>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#45c49a]">
                      {pct}%
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        if (isEditing) {
                          setEditingDomainId(null);
                        } else {
                          setEditingDomainId(dom.id);
                          setDomTitle(dom.title);
                          setDomWeight(String(dom.weightPercentage));
                          setDomDesc(dom.description);
                        }
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit Syllabus
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {isEditing && (
                  <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-3 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <Input
                        value={domTitle}
                        onChange={(e) => setDomTitle(e.target.value)}
                        placeholder="Domain title"
                        className="sm:col-span-2"
                      />
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={domWeight}
                        onChange={(e) => setDomWeight(e.target.value)}
                        placeholder="Weight %"
                      />
                    </div>
                    <Textarea
                      rows={2}
                      value={domDesc}
                      onChange={(e) => setDomDesc(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingDomainId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          void updateCertDomain(dom.id, {
                            title: domTitle.trim() || dom.title,
                            weightPercentage: Math.max(
                              0,
                              Math.min(100, Number(domWeight) || 0)
                            ),
                            description: domDesc.trim(),
                          });
                          setEditingDomainId(null);
                        }}
                      >
                        Save Domain
                      </Button>
                    </div>
                  </div>
                )}

                {/* Study Tasks */}
                <div className="space-y-1.5">
                  {dom.tasks.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          void updateCertDomain(dom.id, {
                            tasks: dom.tasks.map((x) =>
                              x.id === t.id
                                ? { ...x, completed: !x.completed }
                                : x
                            ),
                          })
                        }
                        className="flex items-center gap-2 text-left flex-1 cursor-pointer"
                      >
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                            t.completed
                              ? "border-[#45c49a] bg-[#45c49a] text-[#08251d]"
                              : "border-[var(--border-strong)]"
                          )}
                        >
                          {t.completed && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span
                          className={cn(
                            t.completed &&
                              "line-through text-[var(--text-muted)]"
                          )}
                        >
                          {t.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void updateCertDomain(dom.id, {
                            tasks: dom.tasks.filter((x) => x.id !== t.id),
                          })
                        }
                        className="text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add study task */}
                <div className="flex items-center gap-2">
                  <Input
                    value={newTaskDrafts[dom.id] ?? ""}
                    onChange={(e) =>
                      setNewTaskDrafts((p) => ({
                        ...p,
                        [dom.id]: e.target.value,
                      }))
                    }
                    placeholder="Add study task for this domain..."
                    className="h-8 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 text-xs shrink-0"
                    onClick={() => {
                      const val = newTaskDrafts[dom.id] ?? "";
                      if (val.trim()) {
                        void updateCertDomain(dom.id, {
                          tasks: [
                            ...dom.tasks,
                            {
                              id: `ct-${Date.now()}`,
                              title: val.trim(),
                              completed: false,
                            },
                          ],
                        });
                        setNewTaskDrafts((p) => ({ ...p, [dom.id]: "" }));
                      }
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Task
                  </Button>
                </div>

                {/* Official Resources */}
                <div className="space-y-1.5 pt-1">
                  {dom.resources.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between text-xs rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5"
                    >
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#78a9ff] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" /> {r.title}
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          void updateCertDomain(dom.id, {
                            resources: dom.resources.filter(
                              (x) => x.id !== r.id
                            ),
                          })
                        }
                        className="text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      value={resTitleDrafts[dom.id] ?? ""}
                      onChange={(e) =>
                        setResTitleDrafts((p) => ({
                          ...p,
                          [dom.id]: e.target.value,
                        }))
                      }
                      placeholder="Official resource title"
                      className="h-8 text-xs flex-1 min-w-[160px]"
                    />
                    <Input
                      type="url"
                      value={resUrlDrafts[dom.id] ?? ""}
                      onChange={(e) =>
                        setResUrlDrafts((p) => ({
                          ...p,
                          [dom.id]: e.target.value,
                        }))
                      }
                      placeholder="https://docs.anthropic.com/..."
                      className="h-8 text-xs flex-1 min-w-[200px]"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={() => {
                        const t = resTitleDrafts[dom.id] ?? "";
                        const u = resUrlDrafts[dom.id] ?? "";
                        if (t.trim() && u.trim()) {
                          void updateCertDomain(dom.id, {
                            resources: [
                              ...dom.resources,
                              {
                                id: `cr-${Date.now()}`,
                                title: t.trim(),
                                url: u.trim(),
                                type: "documentation",
                              },
                            ],
                          });
                          setResTitleDrafts((p) => ({ ...p, [dom.id]: "" }));
                          setResUrlDrafts((p) => ({ ...p, [dom.id]: "" }));
                        }
                      }}
                    >
                      Save Link
                    </Button>
                  </div>
                </div>

                {/* Domain Notes */}
                <Textarea
                  rows={2}
                  value={dom.notes}
                  onChange={(e) =>
                    void updateCertDomain(dom.id, { notes: e.target.value })
                  }
                  placeholder={`Notes for ${dom.title}...`}
                  className="text-xs min-h-[48px]"
                />
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Mock Exam Attempts */}
      <Card>
        <CardHeader>
          <CardTitle>
            Mock Exam Scores & Official Attempts ({data.certAttempts.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={handleAddAttempt}
            className="grid grid-cols-1 sm:grid-cols-5 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3"
          >
            <Input
              required
              value={attemptName}
              onChange={(e) => setAttemptName(e.target.value)}
              placeholder="Mock exam name"
              className="sm:col-span-2"
            />
            <Input
              type="date"
              value={attemptDate}
              onChange={(e) => setAttemptDate(e.target.value)}
            />
            <Input
              type="number"
              min={0}
              max={100}
              value={attemptScore}
              onChange={(e) => setAttemptScore(e.target.value)}
              placeholder="Score %"
            />
            <Button type="submit">
              <Plus className="h-4 w-4" /> Record Score
            </Button>
            <div className="sm:col-span-5 flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={attemptOfficial}
                  onChange={(e) => setAttemptOfficial(e.target.checked)}
                  className="accent-[#45c49a]"
                />
                Official Exam Attempt
              </label>
              <Input
                value={attemptNotes}
                onChange={(e) => setAttemptNotes(e.target.value)}
                placeholder="Weak areas or score breakdown notes..."
                className="flex-1 h-8 text-xs"
              />
            </div>
          </form>

          {data.certAttempts.length === 0 ? (
            <p className="py-4 text-center text-xs text-[var(--text-muted)]">
              No mock or official exam scores recorded yet.
            </p>
          ) : (
            <div className="space-y-2">
              {data.certAttempts.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{a.name}</span>
                      <span className="font-mono text-[#78a9ff]">{a.date}</span>
                      <span
                        className={cn(
                          "font-mono font-bold",
                          a.passed ? "text-[#45c49a]" : "text-[#f18b8b]"
                        )}
                      >
                        {a.scorePercentage}% ({a.passed ? "PASS" : "REVIEW"})
                      </span>
                      {a.isOfficialExam && (
                        <span className="rounded-full border border-[#e6bd68]/40 px-2 py-0.5 text-[10px] text-[#e6bd68]">
                          OFFICIAL
                        </span>
                      )}
                    </div>
                    {a.notes && (
                      <p className="mt-0.5 text-[var(--text-secondary)]">
                        {a.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteCertAttempt(a.id)}
                    className="p-1 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
