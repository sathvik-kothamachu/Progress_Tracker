"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  TECHNOLOGY_OPTIONS,
  TECHNOLOGY_PRIORITY_MAP,
  type PriorityLevel,
  type ResourceType,
} from "@/types/tracker";

type QuickTab =
  | "task"
  | "topic"
  | "subtopic"
  | "session"
  | "project"
  | "note"
  | "resource"
  | "revision";

export function QuickAddModal() {
  const {
    data,
    metrics,
    isQuickAddOpen,
    setQuickAddOpen,
    addCustomTask,
    addTopic,
    addSubtopic,
    addCustomSession,
    addProject,
    saveJournalEntry,
    addResource,
    addToRevisionQueue,
  } = useTracker();

  const [tab, setTab] = useState<QuickTab>("task");

  // Shared fields
  const activeSessions = data.sessions.filter((s) => !s.archived);
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const effectiveSessionId = selectedSessionId || activeSessions[0]?.id || "";
  const sessionTopics = data.topics.filter(
    (t) => t.sessionId === effectiveSessionId && !t.archived
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const effectiveTopicId = selectedTopicId || sessionTopics[0]?.id || "";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [technology, setTechnology] = useState<string>("RAG Engineering");
  const [priority, setPriority] = useState<PriorityLevel>("very_high");
  const [date, setDate] = useState<string>(metrics.todayIso || "2027-01-04");
  const [minutes, setMinutes] = useState<string>("60");
  const [url, setUrl] = useState("");
  const [resourceType, setResourceType] =
    useState<ResourceType>("documentation");
  const [practical, setPractical] = useState("");
  const [reminderDays, setReminderDays] = useState("3");

  function resetFields() {
    setTitle("");
    setDescription("");
    setUrl("");
    setPractical("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    if (tab === "task") {
      await addCustomTask({
        title: title.trim(),
        description: description.trim(),
        technology,
        priority,
        plannedDate: date || null,
        estimatedMinutes: Number(minutes) || 60,
      });
    } else if (tab === "topic") {
      if (!effectiveSessionId) return;
      await addTopic(effectiveSessionId, title.trim());
    } else if (tab === "subtopic") {
      if (!effectiveSessionId || !effectiveTopicId) return;
      await addSubtopic(effectiveSessionId, effectiveTopicId, title.trim());
    } else if (tab === "session") {
      await addCustomSession({
        date: date || "2027-01-04",
        title: title.trim(),
        description: description.trim(),
        technology,
        priority,
        estimatedMinutes: Number(minutes) || 60,
        practicalExercise: practical.trim() || "Implement and verify concepts.",
      });
    } else if (tab === "project") {
      await addProject({
        title: title.trim(),
        description: description.trim(),
        techStack: [technology],
      });
    } else if (tab === "note") {
      await saveJournalEntry({
        date: date || metrics.todayIso,
        title: title.trim(),
        whatLearned: description.trim(),
        whatImplemented: "",
        problemsFaced: "",
        importantConcepts: "",
        interviewQuestions: "",
        nextSteps: "",
        technology,
      });
    } else if (tab === "resource") {
      await addResource({
        title: title.trim(),
        url: url.trim() || "https://",
        type: resourceType,
        technology,
        sessionId: effectiveSessionId || null,
        notes: description.trim(),
      });
    } else if (tab === "revision") {
      await addToRevisionQueue({
        title: title.trim(),
        sourceType: "custom",
        sessionId: effectiveSessionId || null,
        technology,
        reminderDays: Number(reminderDays) || 3,
        notes: description.trim(),
      });
    }

    resetFields();
    setQuickAddOpen(false);
  }

  const tabs: Array<{ id: QuickTab; label: string }> = [
    { id: "task", label: "Custom Task" },
    { id: "topic", label: "Topic" },
    { id: "subtopic", label: "Subtopic" },
    { id: "session", label: "Session" },
    { id: "project", label: "Project" },
    { id: "note", label: "Study Note" },
    { id: "resource", label: "Resource" },
    { id: "revision", label: "Revision" },
  ];

  return (
    <Dialog open={isQuickAddOpen} onOpenChange={setQuickAddOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-[#78a9ff]" />
            Quick Add
          </DialogTitle>
          <DialogDescription>
            Add custom tasks, curriculum topics, subtopics, extra sessions,
            projects, notes, resources, or revision reminders.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                tab === t.id
                  ? "border-[#365b8c] bg-[#1c3354] text-[#edf3fb]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 mt-1">
          {(tab === "topic" || tab === "subtopic" || tab === "resource" || tab === "revision") && (
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Target Session</span>
              <Select
                value={effectiveSessionId}
                onChange={(e) => {
                  setSelectedSessionId(e.target.value);
                  setSelectedTopicId("");
                }}
              >
                {activeSessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    W{s.weekNumber} · {s.date} — {s.title}
                  </option>
                ))}
              </Select>
            </label>
          )}

          {tab === "subtopic" && (
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Parent Topic</span>
              <Select
                value={effectiveTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
              >
                {sessionTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </Select>
            </label>
          )}

          <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
            <span>Title</span>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Enter ${tab} title...`}
            />
          </label>

          {tab !== "topic" && tab !== "subtopic" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Technology</span>
                <Select
                  value={technology}
                  onChange={(e) => {
                    const tech = e.target.value;
                    setTechnology(tech);
                    setPriority(TECHNOLOGY_PRIORITY_MAP[tech] ?? "high");
                  }}
                >
                  {TECHNOLOGY_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </label>

              {(tab === "task" || tab === "session") && (
                <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                  <span>Priority</span>
                  <Select
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as PriorityLevel)
                    }
                  >
                    <option value="very_high">Very High Priority</option>
                    <option value="high">High Priority</option>
                    <option value="supporting">Supporting Priority</option>
                  </Select>
                </label>
              )}

              {tab === "resource" && (
                <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                  <span>Resource Type</span>
                  <Select
                    value={resourceType}
                    onChange={(e) =>
                      setResourceType(e.target.value as ResourceType)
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
                </label>
              )}

              {tab === "revision" && (
                <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                  <span>Reminder Interval (days)</span>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={reminderDays}
                    onChange={(e) => setReminderDays(e.target.value)}
                  />
                </label>
              )}
            </div>
          )}

          {(tab === "task" || tab === "session" || tab === "note") && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Date</span>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              {(tab === "task" || tab === "session") && (
                <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                  <span>Estimated Minutes</span>
                  <Input
                    type="number"
                    min={10}
                    max={360}
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                  />
                </label>
              )}
            </div>
          )}

          {tab === "resource" && (
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>URL</span>
              <Input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
              />
            </label>
          )}

          {tab === "session" && (
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Practical Exercise</span>
              <Input
                value={practical}
                onChange={(e) => setPractical(e.target.value)}
                placeholder="Hands-on implementation goal..."
              />
            </label>
          )}

          {tab !== "topic" && tab !== "subtopic" && (
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>{tab === "note" ? "What I learned" : "Description / Notes"}</span>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Details..."
              />
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setQuickAddOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
