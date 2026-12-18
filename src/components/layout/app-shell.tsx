"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck2,
  Clock,
  FlaskConical,
  FolderKanban,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { useTracker } from "@/components/providers/tracker-provider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StudyTimerModal } from "@/components/modals/study-timer-modal";
import { QuickAddModal } from "@/components/modals/quick-add-modal";
import { GlobalSearchModal } from "@/components/modals/global-search-modal";
import { CloudSyncModal } from "@/components/modals/cloud-sync-modal";

const NAV_ITEMS = [
  { href: "/", label: "Daily plan", icon: CalendarCheck2 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/timer", label: "Study timer", icon: Clock },
  {
    href: "/evaluations",
    label: "RAG & Agent eval",
    icon: FlaskConical,
    badge: "NEW",
  },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/journal", label: "Study journal", icon: BookOpen },
  { href: "/revision", label: "Revision queue", icon: RotateCcw },
  { href: "/certification", label: "Certification", icon: Award },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    loading,
    metrics,
    theme,
    toggleTheme,
    setQuickAddOpen,
    setSearchOpen,
    timer,
    openTimer,
  } = useTracker();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const timerMins = Math.floor(timer.secondsLeft / 60);
  const timerSecs = timer.secondsLeft % 60;

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[var(--bg-app)]">
        <div className="hidden md:block w-60 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="h-9 w-44 rounded-lg bg-[var(--bg-surface-secondary)] animate-pulse" />
          <div className="mt-6 space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-9 w-full rounded-lg bg-[var(--bg-surface-secondary)] animate-pulse"
              />
            ))}
          </div>
        </div>
        <div className="flex-1 p-6 space-y-5">
          <div className="h-12 w-80 rounded-xl bg-[var(--bg-surface)] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Desktop Left Workspace Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm transition-all duration-200 shrink-0 sticky top-0 h-screen",
          collapsed ? "w-[72px]" : "w-60"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-3.5">
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4f7df3] text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold tracking-wider uppercase text-[var(--text-primary)]">
                  Agentic AI
                </p>
                <p className="truncate text-[10px] tracking-wider uppercase text-[var(--text-muted)]">
                  Tracker · 2027
                </p>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="px-3 pt-4 pb-1">
          {!collapsed && (
            <p className="px-2 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--text-muted)]">
              Workspace
            </p>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 pb-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors border",
                  active
                    ? "bg-[#1c3354]/90 dark:bg-[#1c3354] text-[#edf3fb] border-[#365b8c]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] border-transparent",
                  collapsed && "justify-center px-2"
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && "badge" in item && item.badge && (
                  <span className="rounded-full border border-[#45c49a]/40 bg-[#45c49a]/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-[#0d9468] dark:text-[#45c49a]">
                    {item.badge}
                  </span>
                )}
                {!collapsed &&
                  item.href === "/revision" &&
                  metrics.dueRevisionsCount > 0 && (
                    <span className="rounded-full border border-[#e6bd68]/45 bg-[#e6bd68]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#b45309] dark:text-[#e6bd68]">
                      {metrics.dueRevisionsCount}
                    </span>
                  )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-3 space-y-2.5">
          {!collapsed && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-2.5">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider uppercase text-[var(--text-muted)]">
                <span>Preparation Window</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-primary)]">
                  Jan 4 – Apr 30
                </span>
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {metrics.officialTotalSessions} sessions
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#6498ff] to-[#45c49a] transition-all duration-300"
                  style={{ width: `${metrics.overallCompletionPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 justify-center text-xs"
              onClick={() => openTimer()}
              title="Open Study Timer"
            >
              <Clock className="h-3.5 w-3.5 text-[#78a9ff]" />
              {!collapsed && (
                <span className="font-mono">
                  {timer.isRunning
                    ? `${String(timerMins).padStart(2, "0")}:${String(
                        timerSecs
                      ).padStart(2, "0")}`
                    : "Timer"}
                </span>
              )}
            </Button>
            {!collapsed && (
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => setSearchOpen(true)}
                title="Global Search (Ctrl+K)"
              >
                <Search className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar & Drawer */}
      <div className="flex flex-1 flex-col min-w-0">
        <div className="flex md:hidden items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 sticky top-0 z-30">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 border border-[var(--border-subtle)] text-[var(--text-primary)] cursor-pointer"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>
          <Link href="/" className="text-sm font-bold tracking-tight">
            Agentic AI Tracker 2027
          </Link>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen(true)}
              className="rounded-lg p-2 border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-pointer"
              aria-label="Global search"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              onClick={() => void toggleTheme()}
              className="rounded-lg p-2 border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-10 w-64 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] p-4 flex flex-col h-full">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <span className="font-bold text-sm">Agentic AI · 2027</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1 text-[var(--text-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-3 flex-1 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium",
                        active
                          ? "bg-[#1c3354] text-[#edf3fb]"
                          : "text-[var(--text-secondary)]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto pb-24">
          {children}
        </main>
      </div>

      {/* Floating Quick Add Button (Section 21) */}
      <button
        onClick={() => setQuickAddOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full border border-[#78a9ff]/40 bg-[#1f4d8f] hover:bg-[#2861b3] text-white px-4 py-3 shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
        title="Quick Add (Task, Topic, Subtopic, Session, Project, Note, Resource, Revision)"
      >
        <Plus className="h-4 w-4" />
        <span className="text-xs font-semibold tracking-wide">Quick Add</span>
      </button>

      <StudyTimerModal />
      <QuickAddModal />
      <GlobalSearchModal />
      <CloudSyncModal />
    </div>
  );
}
