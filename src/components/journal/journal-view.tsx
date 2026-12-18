"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  ExternalLink,
  Link2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TechBadge } from "@/components/shared/priority-tech-badges";
import { TECHNOLOGY_OPTIONS, type ResourceType } from "@/types/tracker";

export function JournalView() {
  const {
    data,
    metrics,
    saveJournalEntry,
    deleteJournalEntry,
    addResource,
    deleteResource,
  } = useTracker();

  const [tab, setTab] = useState<"journal" | "resources">("journal");

  // Journal form
  const [date, setDate] = useState(metrics.todayIso);
  const [title, setTitle] = useState("");
  const [technology, setTechnology] = useState<string>("RAG Engineering");
  const [whatLearned, setWhatLearned] = useState("");
  const [whatImplemented, setWhatImplemented] = useState("");
  const [problemsFaced, setProblemsFaced] = useState("");
  const [importantConcepts, setImportantConcepts] = useState("");
  const [interviewQuestions, setInterviewQuestions] = useState("");
  const [nextSteps, setNextSteps] = useState("");
  const [journalSearch, setJournalSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  // Resource form
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resType, setResType] = useState<ResourceType>("documentation");
  const [resTech, setResTech] = useState<string>("RAG Engineering");
  const [resTopicTag, setResTopicTag] = useState("");
  const [resSessionId, setResSessionId] = useState("");
  const [resNotes, setResNotes] = useState("");
  const [resFilterTech, setResFilterTech] = useState("all");

  const activeSessions = data.sessions.filter((s) => !s.archived);

  const filteredJournals = useMemo(() => {
    const q = journalSearch.trim().toLowerCase();
    return [...data.journalEntries]
      .filter((j) => {
        if (dateFilter && j.date !== dateFilter) return false;
        if (!q) return true;
        return [
          j.title,
          j.whatLearned,
          j.whatImplemented,
          j.problemsFaced,
          j.importantConcepts,
          j.interviewQuestions,
          j.technology,
          j.date,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.journalEntries, journalSearch, dateFilter]);

  const filteredResources = useMemo(
    () =>
      data.resources.filter(
        (r) => resFilterTech === "all" || r.technology === resFilterTech
      ),
    [data.resources, resFilterTech]
  );

  async function handleSaveJournal(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await saveJournalEntry({
      date: date || metrics.todayIso,
      title: title.trim(),
      technology,
      whatLearned: whatLearned.trim(),
      whatImplemented: whatImplemented.trim(),
      problemsFaced: problemsFaced.trim(),
      importantConcepts: importantConcepts.trim(),
      interviewQuestions: interviewQuestions.trim(),
      nextSteps: nextSteps.trim(),
    });
    setTitle("");
    setWhatLearned("");
    setWhatImplemented("");
    setProblemsFaced("");
    setImportantConcepts("");
    setInterviewQuestions("");
    setNextSteps("");
  }

  async function handleAddResource(e: React.FormEvent) {
    e.preventDefault();
    if (!resTitle.trim() || !resUrl.trim()) return;
    await addResource({
      title: resTitle.trim(),
      url: resUrl.trim(),
      type: resType,
      technology: resTech,
      topicTag: resTopicTag.trim(),
      sessionId: resSessionId || null,
      notes: resNotes.trim(),
    });
    setResTitle("");
    setResUrl("");
    setResTopicTag("");
    setResNotes("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#78a9ff]">
            Knowledge Base
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Study Journal & Resource Manager
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Capture daily engineering takeaways, interview questions, and
            curated technical references.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={tab === "journal" ? "default" : "secondary"}
            onClick={() => setTab("journal")}
          >
            <BookOpen className="h-4 w-4" /> Study Journal (
            {data.journalEntries.length})
          </Button>
          <Button
            variant={tab === "resources" ? "default" : "secondary"}
            onClick={() => setTab("resources")}
          >
            <Link2 className="h-4 w-4" /> Resources ({data.resources.length})
          </Button>
        </div>
      </div>

      {tab === "journal" ? (
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>New Study Journal Entry</CardTitle>
              <CardDescription>
                Structured reflection saved locally in IndexedDB
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveJournal} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Entry title (e.g. Hybrid Search + RRF Insights)"
                  />
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                  <Select
                    value={technology}
                    onChange={(e) => setTechnology(e.target.value)}
                  >
                    {TECHNOLOGY_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>What I learned today</span>
                    <Textarea
                      rows={2}
                      value={whatLearned}
                      onChange={(e) => setWhatLearned(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>What I implemented</span>
                    <Textarea
                      rows={2}
                      value={whatImplemented}
                      onChange={(e) => setWhatImplemented(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Problems I faced</span>
                    <Textarea
                      rows={2}
                      value={problemsFaced}
                      onChange={(e) => setProblemsFaced(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Important concepts</span>
                    <Textarea
                      rows={2}
                      value={importantConcepts}
                      onChange={(e) => setImportantConcepts(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Interview questions</span>
                    <Textarea
                      rows={2}
                      value={interviewQuestions}
                      onChange={(e) => setInterviewQuestions(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                    <span>Next learning steps</span>
                    <Textarea
                      rows={2}
                      value={nextSteps}
                      onChange={(e) => setNextSteps(e.target.value)}
                    />
                  </label>
                </div>

                <Button type="submit">
                  <Plus className="h-4 w-4" /> Save Journal Entry
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Search & Date Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
              <Input
                value={journalSearch}
                onChange={(e) => setJournalSearch(e.target.value)}
                placeholder="Search journal entries, concepts, or interview questions..."
                className="pl-8"
              />
            </div>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-40"
            />
            {dateFilter && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDateFilter("")}
              >
                Clear Date
              </Button>
            )}
          </div>

          <div className="space-y-3">
            {filteredJournals.length === 0 ? (
              <Card className="p-8 text-center text-xs text-[var(--text-muted)]">
                No journal entries found.
              </Card>
            ) : (
              filteredJournals.map((j) => (
                <Card key={j.id} className="p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[#78a9ff]">
                        {j.date}
                      </span>
                      <span className="text-sm font-bold text-[var(--text-primary)]">
                        {j.title}
                      </span>
                      <TechBadge technology={j.technology} />
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteJournalEntry(j.id)}
                      className="p-1 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[var(--text-secondary)]">
                    {j.whatLearned && (
                      <p>
                        <strong>Learned:</strong> {j.whatLearned}
                      </p>
                    )}
                    {j.whatImplemented && (
                      <p>
                        <strong>Implemented:</strong> {j.whatImplemented}
                      </p>
                    )}
                    {j.problemsFaced && (
                      <p>
                        <strong>Problems:</strong> {j.problemsFaced}
                      </p>
                    )}
                    {j.importantConcepts && (
                      <p>
                        <strong>Concepts:</strong> {j.importantConcepts}
                      </p>
                    )}
                    {j.interviewQuestions && (
                      <p>
                        <strong>Interview Qs:</strong> {j.interviewQuestions}
                      </p>
                    )}
                    {j.nextSteps && (
                      <p>
                        <strong>Next Steps:</strong> {j.nextSteps}
                      </p>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Save Learning Resource</CardTitle>
              <CardDescription>
                Documentation, YouTube tutorials, GitHub repos, papers, courses,
                blogs, and interview prep
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddResource} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Input
                    required
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Resource title"
                  />
                  <Input
                    required
                    type="url"
                    value={resUrl}
                    onChange={(e) => setResUrl(e.target.value)}
                    placeholder="https://..."
                  />
                  <Select
                    value={resType}
                    onChange={(e) =>
                      setResType(e.target.value as ResourceType)
                    }
                  >
                    <option value="documentation">Documentation</option>
                    <option value="youtube">YouTube Tutorial</option>
                    <option value="github">GitHub Repository</option>
                    <option value="paper">Research Paper</option>
                    <option value="course">Course</option>
                    <option value="blog">Blog</option>
                    <option value="interview">Interview Questions</option>
                  </Select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Select
                    value={resTech}
                    onChange={(e) => setResTech(e.target.value)}
                  >
                    {TECHNOLOGY_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                  <Input
                    value={resTopicTag}
                    onChange={(e) => setResTopicTag(e.target.value)}
                    placeholder="Topic tag (e.g. RAGAS, RRF, ToolNode)"
                  />
                  <Select
                    value={resSessionId}
                    onChange={(e) => setResSessionId(e.target.value)}
                  >
                    <option value="">Optional session link...</option>
                    {activeSessions.map((s) => (
                      <option key={s.id} value={s.id}>
                        W{s.weekNumber} · {s.title}
                      </option>
                    ))}
                  </Select>
                </div>
                <Input
                  value={resNotes}
                  onChange={(e) => setResNotes(e.target.value)}
                  placeholder="Notes on why this resource is useful..."
                />
                <Button type="submit">
                  <Plus className="h-4 w-4" /> Save Resource
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold">
              Saved Resources ({filteredResources.length})
            </h2>
            <Select
              value={resFilterTech}
              onChange={(e) => setResFilterTech(e.target.value)}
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredResources.length === 0 ? (
              <Card className="p-8 text-center text-xs text-[var(--text-muted)] md:col-span-2">
                No saved resources yet.
              </Card>
            ) : (
              filteredResources.map((r) => (
                <Card key={r.id} className="p-4 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#78a9ff] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{r.title}</span>
                      </a>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <TechBadge technology={r.technology} />
                        <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] uppercase text-[var(--text-secondary)]">
                          {r.type}
                        </span>
                        {r.topicTag && (
                          <span className="text-[11px] text-[var(--text-muted)]">
                            #{r.topicTag}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteResource(r.id)}
                      className="p-1 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {r.notes && (
                    <p className="text-[var(--text-secondary)]">{r.notes}</p>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
