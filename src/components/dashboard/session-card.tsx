"use client";

import React, { useMemo, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  GripVertical,
  Lightbulb,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  PriorityBadge,
  StatusBadge,
  TechBadge,
} from "@/components/shared/priority-tech-badges";
import { formatDayHeader } from "@/lib/calculations";
import { cn } from "@/lib/utils";
import {
  TECHNOLOGY_OPTIONS,
  type CurriculumSession,
  type PriorityLevel,
  type ResourceType,
  type SessionStatus,
  type SubtopicItem,
  type TopicItem,
  type UnderstandingLevel,
} from "@/types/tracker";

const UNDERSTANDING_OPTIONS: Array<{
  value: UnderstandingLevel;
  label: string;
}> = [
  { value: "not_understood", label: "Not Understood" },
  { value: "needs_revision", label: "Needs Revision" },
  { value: "partially_understood", label: "Partially Understood" },
  { value: "understood", label: "Understood" },
];

export function SessionCard({
  session,
  defaultExpanded = false,
}: {
  session: CurriculumSession;
  defaultExpanded?: boolean;
}) {
  const {
    data,
    toggleSessionComplete,
    updateSession,
    archiveSession,
    deleteSession,
    openTimer,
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
    addToRevisionQueue,
  } = useTracker();

  const [expanded, setExpanded] = useState(defaultExpanded);
  const [editing, setEditing] = useState(false);
  const [showResources, setShowResources] = useState(false);

  // Edit form state
  const [editTitle, setEditTitle] = useState(session.title);
  const [editDate, setEditDate] = useState(session.date);
  const [editTech, setEditTech] = useState(session.technology);
  const [editPriority, setEditPriority] = useState<PriorityLevel>(
    session.priority
  );
  const [editStatus, setEditStatus] = useState<SessionStatus>(session.status);
  const [editMinutes, setEditMinutes] = useState(
    String(session.estimatedMinutes)
  );
  const [editDesc, setEditDesc] = useState(session.description);
  const [editPractical, setEditPractical] = useState(session.practicalExercise);

  // Topic & subtopic inline inputs
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newSubInputs, setNewSubInputs] = useState<Record<string, string>>({});
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editingTopicVal, setEditingTopicVal] = useState("");
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editingSubVal, setEditingSubVal] = useState("");
  const [movingTopicId, setMovingTopicId] = useState<string | null>(null);
  const [moveTargetSessionId, setMoveTargetSessionId] = useState<string>("");

  // Drag-and-drop state
  const [dragTopicId, setDragTopicId] = useState<string | null>(null);
  const [dragSubId, setDragSubId] = useState<string | null>(null);

  // Resource inline inputs
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resType, setResType] = useState<ResourceType>("documentation");

  // Auto-save note state
  const [noteDraft, setNoteDraft] = useState(session.notes);

  const sessionTopics = useMemo(
    () =>
      data.topics
        .filter((t) => t.sessionId === session.id && !t.archived)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [data.topics, session.id]
  );

  const sessionSubtopics = useMemo(
    () =>
      data.subtopics
        .filter((s) => s.sessionId === session.id && !s.archived)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [data.subtopics, session.id]
  );

  const subsByTopic = useMemo(() => {
    const map = new Map<string, SubtopicItem[]>();
    for (const st of sessionSubtopics) {
      const list = map.get(st.topicId) ?? [];
      list.push(st);
      map.set(st.topicId, list);
    }
    return map;
  }, [sessionSubtopics]);

  const completedSubCount = sessionSubtopics.filter((s) => s.completed).length;
  const isDone = session.status === "completed";
  const previewSubtopics = sessionSubtopics.slice(0, 4);
  const remainingSubCount = Math.max(
    0,
    sessionSubtopics.length - previewSubtopics.length
  );

  const otherSessions = useMemo(
    () => data.sessions.filter((s) => !s.archived && s.id !== session.id),
    [data.sessions, session.id]
  );

  function openEditMode() {
    setEditTitle(session.title);
    setEditDate(session.date);
    setEditTech(session.technology);
    setEditPriority(session.priority);
    setEditStatus(session.status);
    setEditMinutes(String(session.estimatedMinutes));
    setEditDesc(session.description);
    setEditPractical(session.practicalExercise);
    setEditing(true);
  }

  async function saveEdit() {
    await updateSession(session.id, {
      title: editTitle.trim() || session.title,
      date: editDate || session.date,
      technology: editTech,
      priority: editPriority,
      status: editStatus,
      estimatedMinutes: Math.max(5, Number(editMinutes) || 90),
      description: editDesc.trim(),
      practicalExercise: editPractical.trim(),
    });
    setEditing(false);
  }

  async function handleNoteBlur() {
    if (noteDraft !== session.notes) {
      await updateSession(session.id, { notes: noteDraft });
    }
  }

  async function handleAddResource(e: React.FormEvent) {
    e.preventDefault();
    if (!resTitle.trim() || !resUrl.trim()) return;
    const nextLinks = [
      ...session.resourceLinks,
      {
        id: `rl-${Date.now()}`,
        title: resTitle.trim(),
        url: resUrl.trim(),
        type: resType,
      },
    ];
    await updateSession(session.id, { resourceLinks: nextLinks });
    setResTitle("");
    setResUrl("");
  }

  async function handleRemoveResource(id: string) {
    await updateSession(session.id, {
      resourceLinks: session.resourceLinks.filter((r) => r.id !== id),
    });
  }

  function handleTopicMoveOrder(topicIndex: number, dir: -1 | 1) {
    const targetIdx = topicIndex + dir;
    if (targetIdx < 0 || targetIdx >= sessionTopics.length) return;
    const ids = sessionTopics.map((t) => t.id);
    const [moved] = ids.splice(topicIndex, 1);
    ids.splice(targetIdx, 0, moved);
    void reorderTopics(session.id, ids);
  }

  function handleTopicDrop(targetTopicId: string) {
    if (!dragTopicId || dragTopicId === targetTopicId) return;
    const ids = sessionTopics.map((t) => t.id);
    const from = ids.indexOf(dragTopicId);
    const to = ids.indexOf(targetTopicId);
    if (from === -1 || to === -1) return;
    ids.splice(from, 1);
    ids.splice(to, 0, dragTopicId);
    setDragTopicId(null);
    void reorderTopics(session.id, ids);
  }

  function handleSubMoveOrder(
    topicId: string,
    subs: SubtopicItem[],
    subIdx: number,
    dir: -1 | 1
  ) {
    const targetIdx = subIdx + dir;
    if (targetIdx < 0 || targetIdx >= subs.length) return;
    const ids = subs.map((s) => s.id);
    const [moved] = ids.splice(subIdx, 1);
    ids.splice(targetIdx, 0, moved);
    void reorderSubtopics(topicId, ids);
  }

  function handleSubDrop(topic: TopicItem, subs: SubtopicItem[], targetSubId: string) {
    if (!dragSubId || dragSubId === targetSubId) return;
    const ids = subs.map((s) => s.id);
    const from = ids.indexOf(dragSubId);
    const to = ids.indexOf(targetSubId);
    if (from === -1 || to === -1) return;
    ids.splice(from, 1);
    ids.splice(to, 0, dragSubId);
    setDragSubId(null);
    void reorderSubtopics(topic.id, ids);
  }

  return (
    <article
      className={cn(
        "rounded-2xl border p-4 sm:p-5 transition-colors",
        isDone
          ? "border-[#286d5c] bg-gradient-to-br from-[#102a2a]/85 to-[#111c2e] dark:from-[#102a2a]/90 dark:to-[#111c2e] bg-emerald-50/40"
          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
      )}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => void toggleSessionComplete(session)}
            aria-label={
              isDone ? "Undo session completion" : "Mark session complete"
            }
            title={
              isDone ? "Undo completion" : "Mark entire study session complete"
            }
            className={cn(
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer",
              isDone
                ? "border-[#45c49a] bg-[#45c49a] text-[#08251d]"
                : "border-[var(--border-strong)] bg-[var(--bg-input)] hover:border-[#78a9ff]"
            )}
          >
            {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold tracking-wider text-[#2563eb] dark:text-[#78a9ff]">
                {formatDayHeader(session.date)}
              </span>
              <PriorityBadge priority={session.priority} />
              {!session.isOfficial && (
                <span className="rounded-full border border-[#78a9ff]/35 bg-[#78a9ff]/10 px-2 py-0.5 text-[10px] font-semibold text-[#78a9ff]">
                  CUSTOM
                </span>
              )}
              <StatusBadge status={session.status} />
            </div>

            <h3
              className={cn(
                "mt-1 text-base font-bold tracking-tight",
                isDone
                  ? "line-through text-[#0d9468] dark:text-[#a6c8bc]"
                  : "text-[var(--text-primary)]"
              )}
            >
              {session.title}
            </h3>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              <TechBadge
                technology={session.technology}
                priority={session.priority}
              />
              <span>· Week {session.weekNumber}</span>
              <span>
                · {completedSubCount}/{sessionSubtopics.length} subtopics
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline font-mono text-xs text-[var(--text-muted)]">
            {session.estimatedMinutes} min
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => (editing ? setEditing(false) : openEditMode())}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {editing ? "Close" : "Edit"}
            </span>
          </Button>
        </div>
      </div>

      {/* Inline Edit Panel */}
      {editing && (
        <div className="mt-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Session Title</span>
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </label>
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Scheduled Date</span>
              <Input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />
            </label>
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Technology</span>
              <Select
                value={editTech}
                onChange={(e) => setEditTech(e.target.value)}
              >
                {TECHNOLOGY_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Priority</span>
                <Select
                  value={editPriority}
                  onChange={(e) =>
                    setEditPriority(e.target.value as PriorityLevel)
                  }
                >
                  <option value="very_high">Very High</option>
                  <option value="high">High</option>
                  <option value="supporting">Supporting</option>
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Status</span>
                <Select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as SessionStatus)
                  }
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="blocked">Blocked</option>
                </Select>
              </label>
              <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
                <span>Minutes</span>
                <Input
                  type="number"
                  min={5}
                  max={360}
                  value={editMinutes}
                  onChange={(e) => setEditMinutes(e.target.value)}
                />
              </label>
            </div>
          </div>
          <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
            <span>Description</span>
            <Textarea
              rows={2}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
            />
          </label>
          <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
            <span>Practical Exercise</span>
            <Textarea
              rows={2}
              value={editPractical}
              onChange={(e) => setEditPractical(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => void archiveSession(session.id, !session.archived)}
              >
                <Archive className="h-3.5 w-3.5" />
                {session.archived ? "Unarchive" : "Archive"}
              </Button>
              {!session.isOfficial && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Delete custom session "${session.title}"?`
                      )
                    ) {
                      void deleteSession(session.id);
                    }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={() => void saveEdit()}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Subtopic Pill Chips (Screenshot 1 look) */}
      {!expanded && sessionSubtopics.length > 0 && (
        <div className="mt-3 sm:pl-8 flex flex-wrap items-center gap-1.5">
          {previewSubtopics.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => void toggleSubtopicComplete(sub.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors cursor-pointer",
                sub.completed
                  ? "border-[#45c49a]/45 bg-[#45c49a]/12 text-[#0d9468] dark:text-[#45c49a]"
                  : sub.understanding === "needs_revision"
                  ? "border-[#e6bd68]/45 bg-[#e6bd68]/10 text-[#b45309] dark:text-[#e6bd68]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              )}
            >
              <Check
                className={cn(
                  "h-3 w-3",
                  sub.completed ? "opacity-100" : "opacity-40"
                )}
              />
              <span>{sub.title}</span>
            </button>
          ))}
          {remainingSubCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="inline-flex items-center rounded-lg border border-[#78a9ff]/35 bg-[#78a9ff]/10 px-2.5 py-1 text-xs font-medium text-[#2563eb] dark:text-[#78a9ff] hover:bg-[#78a9ff]/20 cursor-pointer"
            >
              +{remainingSubCount} more
            </button>
          )}
        </div>
      )}

      {/* Practical Exercise Box */}
      <div className="mt-3 sm:ml-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5">
        <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-[#b45309] dark:text-[#e6bd68]">
          <Lightbulb className="h-3.5 w-3.5" />
          <span>Practical Exercise</span>
        </div>
        <p className="mt-1 text-xs text-[var(--text-primary)] leading-relaxed">
          {session.practicalExercise}
        </p>
      </div>

      {/* Expandable Topic -> Subtopic Hierarchy */}
      {expanded && (
        <div className="mt-3 sm:ml-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5 space-y-3">
          {session.description && (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {session.description}
            </p>
          )}

          <div className="space-y-3">
            {sessionTopics.map((topic, tIdx) => {
              const topicSubs = subsByTopic.get(topic.id) ?? [];
              const isEditingThisTopic = editingTopicId === topic.id;
              const isMovingThisTopic = movingTopicId === topic.id;

              return (
                <div
                  key={topic.id}
                  draggable
                  onDragStart={() => setDragTopicId(topic.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleTopicDrop(topic.id)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <GripVertical
                        className="h-3.5 w-3.5 text-[var(--text-muted)] cursor-grab shrink-0"
                        aria-label="Drag to reorder topic"
                      />
                      {isEditingThisTopic ? (
                        <div className="flex items-center gap-1.5 flex-1">
                          <Input
                            value={editingTopicVal}
                            onChange={(e) => setEditingTopicVal(e.target.value)}
                            className="h-7 text-xs"
                          />
                          <Button
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => {
                              void updateTopic(topic.id, editingTopicVal);
                              setEditingTopicId(null);
                            }}
                          >
                            Save
                          </Button>
                        </div>
                      ) : (
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] truncate">
                          {topic.title}
                        </h4>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTopicMoveOrder(tIdx, -1)}
                        disabled={tIdx === 0}
                        className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                        title="Move topic up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTopicMoveOrder(tIdx, 1)}
                        disabled={tIdx === sessionTopics.length - 1}
                        className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                        title="Move topic down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMovingTopicId(
                            isMovingThisTopic ? null : topic.id
                          );
                          setMoveTargetSessionId(otherSessions[0]?.id ?? "");
                        }}
                        className="p-1 text-[var(--text-muted)] hover:text-[#78a9ff] cursor-pointer"
                        title="Move topic to another session"
                      >
                        <ArrowRightLeft className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTopicId(topic.id);
                          setEditingTopicVal(topic.title);
                        }}
                        className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                        title="Rename topic"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Delete topic "${topic.title}" and its subtopics?`
                            )
                          ) {
                            void deleteTopic(topic.id);
                          }
                        }}
                        className="p-1 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                        title="Delete topic"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {isMovingThisTopic && (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-2">
                      <Select
                        value={moveTargetSessionId}
                        onChange={(e) => setMoveTargetSessionId(e.target.value)}
                        className="h-7 text-xs flex-1 min-w-[200px]"
                      >
                        {otherSessions.map((os) => (
                          <option key={os.id} value={os.id}>
                            W{os.weekNumber} · {os.date} — {os.title}
                          </option>
                        ))}
                      </Select>
                      <Button
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => {
                          if (moveTargetSessionId) {
                            void moveTopicToSession(
                              topic.id,
                              moveTargetSessionId
                            );
                            setMovingTopicId(null);
                          }
                        }}
                      >
                        Move
                      </Button>
                    </div>
                  )}

                  {/* Subtopic List */}
                  <div className="space-y-1.5">
                    {topicSubs.map((sub, sIdx) => {
                      const isEditingSub = editingSubId === sub.id;
                      const isWeak =
                        sub.understanding === "not_understood" ||
                        sub.understanding === "needs_revision";

                      return (
                        <div
                          key={sub.id}
                          draggable
                          onDragStart={() => setDragSubId(sub.id)}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => handleSubDrop(topic, topicSubs, sub.id)}
                          className={cn(
                            "flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs",
                            sub.completed
                              ? "border-[#45c49a]/35 bg-[#45c49a]/8"
                              : isWeak
                              ? "border-[#e6bd68]/30 bg-[var(--bg-surface-elevated)]"
                              : "border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]"
                          )}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <input
                              type="checkbox"
                              checked={sub.completed}
                              onChange={() =>
                                void toggleSubtopicComplete(sub.id)
                              }
                              className="h-3.5 w-3.5 accent-[#45c49a] cursor-pointer shrink-0"
                            />
                            {isEditingSub ? (
                              <div className="flex items-center gap-1 flex-1">
                                <Input
                                  value={editingSubVal}
                                  onChange={(e) =>
                                    setEditingSubVal(e.target.value)
                                  }
                                  className="h-6 text-xs"
                                />
                                <Button
                                  size="sm"
                                  className="h-6 px-2 text-[11px]"
                                  onClick={() => {
                                    void updateSubtopic(sub.id, {
                                      title: editingSubVal.trim() || sub.title,
                                    });
                                    setEditingSubId(null);
                                  }}
                                >
                                  OK
                                </Button>
                              </div>
                            ) : (
                              <span
                                className={cn(
                                  "truncate",
                                  sub.completed
                                    ? "line-through text-[var(--text-muted)]"
                                    : "text-[var(--text-primary)]"
                                )}
                              >
                                {sub.title}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <select
                              aria-label={`Understanding level for ${sub.title}`}
                              value={sub.understanding}
                              onChange={(e) =>
                                void updateSubtopic(sub.id, {
                                  understanding: e.target
                                    .value as UnderstandingLevel,
                                })
                              }
                              className={cn(
                                "rounded-md border px-1.5 py-0.5 text-[10px] font-medium bg-[var(--bg-input)] cursor-pointer",
                                sub.understanding === "understood"
                                  ? "border-[#45c49a]/40 text-[#0d9468] dark:text-[#45c49a]"
                                  : sub.understanding === "needs_revision"
                                  ? "border-[#e6bd68]/45 text-[#b45309] dark:text-[#e6bd68]"
                                  : sub.understanding === "not_understood"
                                  ? "border-[#f18b8b]/40 text-[#dc2626] dark:text-[#f18b8b]"
                                  : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                              )}
                            >
                              {UNDERSTANDING_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() =>
                                void addToRevisionQueue({
                                  title: sub.title,
                                  sourceType: "subtopic",
                                  sourceId: sub.id,
                                  sessionId: session.id,
                                  technology: session.technology,
                                })
                              }
                              className="rounded-md border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)] hover:text-[#78a9ff] hover:border-[#78a9ff]/40 cursor-pointer"
                              title="Add to Revision Queue"
                            >
                              +Revise
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleSubMoveOrder(topic.id, topicSubs, sIdx, -1)
                              }
                              disabled={sIdx === 0}
                              className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                              title="Move up"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleSubMoveOrder(topic.id, topicSubs, sIdx, 1)
                              }
                              disabled={sIdx === topicSubs.length - 1}
                              className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                              title="Move down"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSubId(sub.id);
                                setEditingSubVal(sub.title);
                              }}
                              className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                              title="Edit subtopic"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteSubtopic(sub.id)}
                              className="p-0.5 text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                              title="Delete subtopic"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add subtopic inline */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <Input
                      value={newSubInputs[topic.id] ?? ""}
                      onChange={(e) =>
                        setNewSubInputs((prev) => ({
                          ...prev,
                          [topic.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const val = newSubInputs[topic.id] ?? "";
                          if (val.trim()) {
                            void addSubtopic(session.id, topic.id, val);
                            setNewSubInputs((prev) => ({
                              ...prev,
                              [topic.id]: "",
                            }));
                          }
                        }
                      }}
                      placeholder="Add subtopic..."
                      className="h-7 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="h-7 text-xs px-2.5"
                      onClick={() => {
                        const val = newSubInputs[topic.id] ?? "";
                        if (val.trim()) {
                          void addSubtopic(session.id, topic.id, val);
                          setNewSubInputs((prev) => ({
                            ...prev,
                            [topic.id]: "",
                          }));
                        }
                      }}
                    >
                      <Plus className="h-3 w-3" /> Subtopic
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Topic Inline */}
          <div className="flex items-center gap-2">
            <Input
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (newTopicTitle.trim()) {
                    void addTopic(session.id, newTopicTitle);
                    setNewTopicTitle("");
                  }
                }
              }}
              placeholder="Add new topic group to this session..."
              className="h-8 text-xs"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="h-8 text-xs shrink-0"
              onClick={() => {
                if (newTopicTitle.trim()) {
                  void addTopic(session.id, newTopicTitle);
                  setNewTopicTitle("");
                }
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add Topic
            </Button>
          </div>
        </div>
      )}

      {/* Resources Panel */}
      {showResources && (
        <div className="mt-3 sm:ml-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">
              Session Resource Links ({session.resourceLinks.length})
            </span>
          </div>
          {session.resourceLinks.length > 0 && (
            <div className="space-y-1.5">
              {session.resourceLinks.map((rl) => (
                <div
                  key={rl.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
                >
                  <a
                    href={rl.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 text-[#2563eb] dark:text-[#78a9ff] hover:underline truncate"
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span className="truncate">{rl.title}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      ({rl.type})
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleRemoveResource(rl.id)}
                    className="text-[var(--text-muted)] hover:text-[#f18b8b] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <form
            onSubmit={handleAddResource}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2"
          >
            <Input
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="Title"
              className="h-8 text-xs"
            />
            <Input
              type="url"
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
              placeholder="https://..."
              className="h-8 text-xs sm:col-span-2"
            />
            <div className="flex gap-1.5">
              <Select
                value={resType}
                onChange={(e) => setResType(e.target.value as ResourceType)}
                className="h-8 text-xs"
              >
                <option value="documentation">Docs</option>
                <option value="youtube">Video</option>
                <option value="github">GitHub</option>
                <option value="paper">Paper</option>
                <option value="blog">Blog</option>
              </Select>
              <Button type="submit" size="sm" className="h-8 text-xs shrink-0">
                Add
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Notes & Bottom Action Row */}
      <div className="mt-3 sm:ml-8 space-y-2.5">
        <Textarea
          rows={2}
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          onBlur={() => void handleNoteBlur()}
          placeholder="Add learning notes, links, blockers, or takeaways... (auto-saves)"
          className="text-xs min-h-[44px]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Hide Topics
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> Details (
                  {sessionSubtopics.length})
                </>
              )}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setShowResources((v) => !v)}
            >
              <Link2 className="h-3.5 w-3.5" /> Resources
              {session.resourceLinks.length > 0 &&
                ` (${session.resourceLinks.length})`}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => openTimer(session.id)}
            >
              <Clock className="h-3.5 w-3.5 text-[#78a9ff]" /> Timer
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {isDone && (
              <span className="text-xs font-medium text-[#0d9468] dark:text-[#45c49a]">
                ✓ Completed
              </span>
            )}
            <Button
              type="button"
              size="sm"
              variant={isDone ? "outline" : "success"}
              onClick={() => void toggleSessionComplete(session)}
            >
              {isDone ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" /> Undo Completion
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" /> Mark Completed
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
