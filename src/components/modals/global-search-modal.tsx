"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TechBadge } from "@/components/shared/priority-tech-badges";

export function GlobalSearchModal() {
  const router = useRouter();
  const { data, isSearchOpen, setSearchOpen } = useTracker();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const items: Array<{
      kind: string;
      title: string;
      sub: string;
      tech?: string;
      href: string;
    }> = [];

    for (const s of data.sessions) {
      if (s.archived) continue;
      if (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.technology.toLowerCase().includes(q) ||
        s.date.includes(q)
      ) {
        items.push({
          kind: `Session W${s.weekNumber}`,
          title: s.title,
          sub: `${s.date} · ${s.practicalExercise}`,
          tech: s.technology,
          href: `/?week=${s.weekNumber}&session=${s.id}`,
        });
      }
    }

    for (const st of data.subtopics) {
      if (st.archived) continue;
      if (st.title.toLowerCase().includes(q)) {
        const parent = data.sessions.find((s) => s.id === st.sessionId);
        items.push({
          kind: "Subtopic",
          title: st.title,
          sub: parent ? `W${parent.weekNumber} · ${parent.title}` : "",
          tech: parent?.technology,
          href: parent ? `/?week=${parent.weekNumber}&session=${parent.id}` : "/",
        });
      }
    }

    for (const r of data.resources) {
      if (
        r.title.toLowerCase().includes(q) ||
        r.technology.toLowerCase().includes(q)
      ) {
        items.push({
          kind: "Resource",
          title: r.title,
          sub: r.url,
          tech: r.technology,
          href: "/journal?tab=resources",
        });
      }
    }

    for (const j of data.journalEntries) {
      if (
        j.title.toLowerCase().includes(q) ||
        j.whatLearned.toLowerCase().includes(q)
      ) {
        items.push({
          kind: "Journal",
          title: j.title,
          sub: j.date,
          tech: j.technology,
          href: "/journal",
        });
      }
    }

    for (const p of data.projects) {
      if (p.title.toLowerCase().includes(q)) {
        items.push({
          kind: "Project",
          title: p.title,
          sub: p.description,
          href: "/projects",
        });
      }
    }

    return items.slice(0, 20);
  }, [query, data]);

  return (
    <Dialog open={isSearchOpen} onOpenChange={setSearchOpen}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-sm">
            <Search className="h-4 w-4 text-[#78a9ff]" />
            Global Curriculum & Workspace Search
          </DialogTitle>
        </DialogHeader>
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search sessions, subtopics (e.g. RAGAS, HyDE, LangGraph), resources, notes..."
        />
        <div className="max-h-80 overflow-y-auto space-y-1.5">
          {!query.trim() && (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">
              Type any topic, subtopic, date (e.g. 2027-02-22), or resource.
            </p>
          )}
          {query.trim() && results.length === 0 && (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">
              No matching records found.
            </p>
          )}
          {results.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSearchOpen(false);
                router.push(item.href);
              }}
              className="w-full text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--border-strong)] p-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {item.title}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.tech && <TechBadge technology={item.tech} />}
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    {item.kind}
                  </span>
                </div>
              </div>
              {item.sub && (
                <p className="mt-1 text-[11px] text-[var(--text-secondary)] truncate">
                  {item.sub}
                </p>
              )}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
