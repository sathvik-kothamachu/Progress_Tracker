"use client";

import React, { useState } from "react";
import {
  Cloud,
  CloudDownload,
  CloudOff,
  CloudUpload,
  Lock,
  RefreshCw,
} from "lucide-react";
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

export function CloudSyncModal() {
  const {
    cloudSync,
    syncPasskey,
    setSyncPasskey,
    checkCloudSync,
    pushToCloud,
    pullFromCloud,
    isCloudModalOpen,
    setCloudModalOpen,
  } = useTracker();

  const [draft, setDraft] = useState(syncPasskey);

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    setSyncPasskey(trimmed);
    await checkCloudSync(trimmed);
  }

  return (
    <Dialog open={isCloudModalOpen} onOpenChange={setCloudModalOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-[#78a9ff]" />
            Supabase Cloud Sync
          </DialogTitle>
          <DialogDescription>
            Sync your learning tracker across laptops and browsers. Enter your
            SYNC_PASSKEY once per device.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-xs">
            <span className="text-[var(--text-secondary)]">Status</span>
            <span className="font-semibold flex items-center gap-1.5">
              {cloudSync.status === "synced" && (
                <span className="text-[#45c49a]">Connected & Synced</span>
              )}
              {cloudSync.status === "ready" && (
                <span className="text-[#78a9ff]">Connected (Ready)</span>
              )}
              {cloudSync.status === "syncing" && (
                <span className="text-[#78a9ff]">Syncing...</span>
              )}
              {cloudSync.status === "locked" && (
                <span className="text-[#e6bd68] inline-flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5" /> Sync Passkey Required
                </span>
              )}
              {cloudSync.status === "unconfigured" && (
                <span className="text-[var(--text-muted)] inline-flex items-center gap-1">
                  <CloudOff className="h-3.5 w-3.5" /> Local Only
                </span>
              )}
              {cloudSync.status === "error" && (
                <span className="text-[#f18b8b]">Sync Error</span>
              )}
              {cloudSync.status === "checking" && (
                <span className="text-[var(--text-muted)]">Checking...</span>
              )}
            </span>
          </div>

          {cloudSync.error && (
            <div className="rounded-lg border border-[#e6bd68]/40 bg-[#e6bd68]/10 px-3 py-2 text-xs text-[#b45309] dark:text-[#e6bd68]">
              {cloudSync.error}
            </div>
          )}

          <form onSubmit={handleConnect} className="space-y-2.5">
            <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
              <span>Sync Passkey (SYNC_PASSKEY)</span>
              <Input
                type="password"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Enter your sync passkey..."
                autoFocus
              />
            </label>
            <Button type="submit" className="w-full">
              <RefreshCw className="h-3.5 w-3.5" />
              Save Passkey & Sync Now
            </Button>
          </form>

          {cloudSync.configured && cloudSync.status !== "locked" && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                disabled={cloudSync.status === "syncing"}
                onClick={() => void pushToCloud({ overridePasskey: draft.trim() })}
              >
                <CloudUpload className="h-3.5 w-3.5 text-[#78a9ff]" />
                Push Local
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={cloudSync.status === "syncing"}
                onClick={() => void pullFromCloud({ overridePasskey: draft.trim() })}
              >
                <CloudDownload className="h-3.5 w-3.5 text-[#45c49a]" />
                Pull Cloud
              </Button>
            </div>
          )}

          {cloudSync.cloudUpdatedAt && (
            <p className="text-[11px] text-center text-[var(--text-muted)]">
              Last cloud update:{" "}
              {new Date(cloudSync.cloudUpdatedAt).toLocaleString()}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
