"use client";

import React, { useState } from "react";
import {
  Check,
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { safePercent } from "@/lib/calculations";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/tracker";

export function ProjectsView() {
  const {
    data,
    addProject,
    updateProject,
    deleteProject,
    toggleMilestone,
    addMilestone,
    deleteMilestone,
  } = useTracker();

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [stack, setStack] = useState("Python, FastAPI, LangGraph, RAGAS");
  const [repoUrl, setRepoUrl] = useState("");
  const [deployUrl, setDeployUrl] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editRepo, setEditRepo] = useState("");
  const [editDeploy, setEditDeploy] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editStatus, setEditStatus] = useState<ProjectStatus>("planned");

  const [newMilestoneText, setNewMilestoneText] = useState<
    Record<string, string>
  >({});

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await addProject({
      title: title.trim(),
      description: desc.trim(),
      techStack: stack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      repoUrl: repoUrl.trim(),
      deployUrl: deployUrl.trim(),
    });
    setTitle("");
    setDesc("");
    setRepoUrl("");
    setDeployUrl("");
    setShowAdd(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#78a9ff]">
            Practical Portfolio & Capstone
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Project & Capstone Tracker
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Track milestones for your Agentic Research and Knowledge Assistant
            capstone (LangGraph primary) and side projects.
          </p>
        </div>

        <Button onClick={() => setShowAdd((v) => !v)}>
          <Plus className="h-4 w-4" /> New Project
        </Button>
      </div>

      {showAdd && (
        <Card>
          <CardHeader>
            <CardTitle>Create Project</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Project title"
                />
                <Input
                  value={stack}
                  onChange={(e) => setStack(e.target.value)}
                  placeholder="Tech stack (comma-separated)"
                />
                <Input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="GitHub repository URL"
                />
                <Input
                  type="url"
                  value={deployUrl}
                  onChange={(e) => setDeployUrl(e.target.value)}
                  placeholder="Live deployment URL"
                />
              </div>
              <Textarea
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Architecture summary and project goals..."
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAdd(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Create Project</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-5">
        {data.projects.map((proj) => {
          const milestones = data.projectMilestones
            .filter((m) => m.projectId === proj.id)
            .sort((a, b) => a.orderIndex - b.orderIndex);
          const doneCount = milestones.filter((m) => m.completed).length;
          const pct = safePercent(doneCount, milestones.length);
          const isEditing = editingId === proj.id;

          return (
            <Card
              key={proj.id}
              className={cn(
                proj.isCapstone && "border-[#365b8c]"
              )}
            >
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <FolderKanban className="h-4 w-4 text-[#78a9ff]" />
                      {proj.isCapstone && (
                        <span className="rounded-full border border-[#45c49a]/40 bg-[#45c49a]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#45c49a]">
                          Capstone
                        </span>
                      )}
                      <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--text-secondary)]">
                        {proj.status.replace("_", " ")}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{proj.title}</CardTitle>
                    <CardDescription>{proj.description}</CardDescription>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-right mr-2">
                      <div className="font-mono text-xl font-extrabold text-[#45c49a]">
                        {pct}%
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {doneCount}/{milestones.length} milestones
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        if (isEditing) {
                          setEditingId(null);
                        } else {
                          setEditingId(proj.id);
                          setEditTitle(proj.title);
                          setEditDesc(proj.description);
                          setEditRepo(proj.repoUrl);
                          setEditDeploy(proj.deployUrl);
                          setEditNotes(proj.notes);
                          setEditStatus(proj.status);
                        }
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>
                    {!proj.isCapstone && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          if (window.confirm(`Delete "${proj.title}"?`)) {
                            void deleteProject(proj.id);
                          }
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="h-2 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6498ff] to-[#45c49a] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Tech Stack & Links */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {proj.techStack.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    {proj.repoUrl && (
                      <a
                        href={proj.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#78a9ff] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" /> GitHub
                      </a>
                    )}
                    {proj.deployUrl && (
                      <a
                        href={proj.deployUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#45c49a] hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" /> Deployment
                      </a>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-3.5 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Title"
                      />
                      <Select
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(e.target.value as ProjectStatus)
                        }
                      >
                        <option value="planned">Planned</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </Select>
                      <Input
                        value={editRepo}
                        onChange={(e) => setEditRepo(e.target.value)}
                        placeholder="Repo URL"
                      />
                      <Input
                        value={editDeploy}
                        onChange={(e) => setEditDeploy(e.target.value)}
                        placeholder="Deploy URL"
                      />
                    </div>
                    <Textarea
                      rows={2}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="Description"
                    />
                    <Textarea
                      rows={2}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Architecture notes"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          void updateProject(proj.id, {
                            title: editTitle.trim() || proj.title,
                            description: editDesc.trim(),
                            repoUrl: editRepo.trim(),
                            deployUrl: editDeploy.trim(),
                            notes: editNotes.trim(),
                            status: editStatus,
                          });
                          setEditingId(null);
                        }}
                      >
                        Save Project
                      </Button>
                    </div>
                  </div>
                )}

                {/* Milestones */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {milestones.map((m, idx) => (
                    <div
                      key={m.id}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-colors",
                        m.completed
                          ? "border-[#45c49a]/40 bg-[#45c49a]/10 text-[#0d9468] dark:text-[#45c49a]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => void toggleMilestone(m.id)}
                        className="flex items-center gap-2 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                            m.completed
                              ? "border-[#45c49a] bg-[#45c49a] text-[#08251d]"
                              : "border-[var(--border-strong)]"
                          )}
                        >
                          {m.completed && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span className="truncate font-medium">
                          {idx + 1}. {m.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteMilestone(m.id)}
                        className="text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                        title="Remove milestone"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add Milestone */}
                <div className="flex items-center gap-2">
                  <Input
                    value={newMilestoneText[proj.id] ?? ""}
                    onChange={(e) =>
                      setNewMilestoneText((p) => ({
                        ...p,
                        [proj.id]: e.target.value,
                      }))
                    }
                    placeholder="Add custom milestone..."
                    className="h-8 text-xs max-w-xs"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 text-xs"
                    onClick={() => {
                      const val = newMilestoneText[proj.id] ?? "";
                      if (val.trim()) {
                        void addMilestone(proj.id, val);
                        setNewMilestoneText((p) => ({ ...p, [proj.id]: "" }));
                      }
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Milestone
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
