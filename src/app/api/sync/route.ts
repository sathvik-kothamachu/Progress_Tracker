import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { trackerExportSchema } from "@/lib/backup-schema";

const SNAPSHOT_ROW_ID = "primary";

function getSupabaseConfig() {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const serviceKey = (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ""
  ).trim();
  const passkey = (process.env.SYNC_PASSKEY || "").trim();

  return {
    url,
    serviceKey,
    passkey,
    isConfigured: Boolean(url && serviceKey),
  };
}

function buildSupabaseHeaders(
  serviceKey: string,
  extra: Record<string, string> = {}
): Record<string, string> {
  // New sb_secret_* keys are opaque tokens (not JWTs) and use only the `apikey` header.
  // Legacy service_role JWT keys (eyJ...) accept both `apikey` and `Authorization: Bearer`.
  const base: Record<string, string> = {
    apikey: serviceKey,
    ...extra,
  };
  if (!serviceKey.startsWith("sb_")) {
    base.Authorization = `Bearer ${serviceKey}`;
  }
  return base;
}

function isAuthorized(request: Request, expectedPasskey: string): boolean {
  if (!expectedPasskey) return true;
  const provided = (request.headers.get("x-sync-key") || "").trim();
  if (!provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expectedPasskey, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const cfg = getSupabaseConfig();
  if (!cfg.isConfigured) {
    return NextResponse.json({
      configured: false,
      requiresPasskey: Boolean(cfg.passkey),
      hasSnapshot: false,
      updatedAt: null,
      payload: null,
    });
  }

  if (!isAuthorized(request, cfg.passkey)) {
    return NextResponse.json(
      {
        configured: true,
        requiresPasskey: true,
        error: "Invalid or missing sync passkey.",
      },
      { status: 401 }
    );
  }

  try {
    const endpoint = `${cfg.url}/rest/v1/tracker_snapshots?id=eq.${SNAPSHOT_ROW_ID}&select=id,payload,schema_version,updated_at`;
    const res = await fetch(endpoint, {
      method: "GET",
      headers: buildSupabaseHeaders(cfg.serviceKey, {
        Accept: "application/json",
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        {
          configured: true,
          error: `Supabase query failed (${res.status}): ${errText}`,
        },
        { status: 502 }
      );
    }

    const rows = (await res.json()) as Array<{
      id: string;
      payload: unknown;
      schema_version: number;
      updated_at: string;
    }>;

    const row = rows[0];
    if (!row) {
      return NextResponse.json({
        configured: true,
        requiresPasskey: Boolean(cfg.passkey),
        hasSnapshot: false,
        updatedAt: null,
        payload: null,
      });
    }

    return NextResponse.json({
      configured: true,
      requiresPasskey: Boolean(cfg.passkey),
      hasSnapshot: true,
      updatedAt: row.updated_at,
      payload: row.payload,
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        error:
          err instanceof Error ? err.message : "Failed to reach Supabase.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const cfg = getSupabaseConfig();
  if (!cfg.isConfigured) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Supabase is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to environment variables.",
      },
      { status: 503 }
    );
  }

  if (!isAuthorized(request, cfg.passkey)) {
    return NextResponse.json(
      {
        configured: true,
        requiresPasskey: true,
        error: "Invalid or missing sync passkey.",
      },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = trackerExportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid tracker backup payload.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const endpoint = `${cfg.url}/rest/v1/tracker_snapshots?on_conflict=id`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: buildSupabaseHeaders(cfg.serviceKey, {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=representation",
      }),
      body: JSON.stringify({
        id: SNAPSHOT_ROW_ID,
        payload: parsed.data,
        schema_version: parsed.data.schemaVersion,
        updated_at: now,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        {
          error: `Supabase upsert failed (${res.status}): ${errText}`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      updatedAt: now,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to sync to Supabase.",
      },
      { status: 500 }
    );
  }
}
