# Agentic AI Learning Tracker 2027

A local-first personal learning management dashboard for a 4-month Applied AI / Generative AI Engineer preparation journey (**January 4 – April 30, 2027**).

## Key Features

- **Zero Authentication / Immediate Dashboard**: Opens directly to the personal dashboard—no login, signup, or account creation.
- **Authoritative 17-Week, 101-Session Curriculum**:
  - Monday–Saturday learning schedule, Sunday rest day.
  - Week 17 (Apr 26–30) includes 5 sessions for Capstone, Revision, and Certification Readiness.
  - Priority hierarchy: **Very High** (RAG Engineering, Advanced RAG, RAG Evaluation & AI Evaluation, Agentic AI, LangGraph, Agent Evaluation), **High** (Python for AI, LLM Engineering, Prompt Engineering, LangChain, MCP, Agent Skills), **Supporting** (DeepAgents, Git & GitHub, Fine-Tuning/LoRA/QLoRA, AWS/Azure, Docker/FastAPI, Claude Certification).
- **Topic & Subtopic Hierarchy Management**:
  - Expandable topic groups and individual subtopic checkboxes per session.
  - Add, edit, delete, drag-and-drop reorder, and move topics between sessions.
  - Subtopic understanding tracker (`Not Understood`, `Needs Revision`, `Partially Understood`, `Understood`) + Revision Queue with spaced reminders.
- **RAG & Agent Evaluation Lab**:
  - Record real RAGAS & retrieval experiments (Faithfulness, Answer Relevancy, Context Precision/Recall, Latency, Cost) with multi-experiment comparison charts.
  - Record Agent evaluation test cases (tool selection/call/argument accuracy, trajectory quality, error recovery, human approval gates) with pass-rate trends.
- **Analytics, Study Timer, Projects, Journal & Certification**:
  - 11 live Recharts visualizations filtered by date and technology.
  - Built-in study timer (25m, 50m, 60m, 90m, custom) + manual/Cyient internship time logging.
  - Pre-seeded Capstone (*Agentic Research and Knowledge Assistant*) with 12 milestones + custom projects.
  - *Claude Certified Architect – Foundations* readiness tracker with editable domain weights and mock exam logs.
- **IndexedDB Persistence & Backup**:
  - All changes persist automatically in browser-local IndexedDB via **Dexie.js** (`AgenticAILearningTracker2027`, versioned schema).
  - Export complete JSON backups, import JSON backups, export CSV progress reports, and reset with confirmation.

## Project Structure

```text
src/
├── app/
│   ├── globals.css                  # Dark-navy & light theme design tokens
│   ├── layout.tsx                   # Root layout + Sonner toaster
│   └── (app)/
│       ├── layout.tsx               # TrackerProvider + AppShell
│       ├── page.tsx                 # Main Dashboard (monthly/weekly nav + session cards)
│       ├── analytics/page.tsx       # 11 Recharts analytics + badges
│       ├── timer/page.tsx           # Study timer + Cyient manual logs
│       ├── evaluations/page.tsx     # RAG Experiments + Agent Evaluation Lab
│       ├── projects/page.tsx        # Capstone & custom project tracker
│       ├── journal/page.tsx         # Study Journal & Resource Manager
│       ├── revision/page.tsx        # Weak Topics & Revision Queue
│       ├── certification/page.tsx   # Claude Certified Architect tracker
│       └── settings/page.tsx        # Preferences, JSON/CSV backup & restore
├── components/
│   ├── analytics/                   # Analytics dashboard view
│   ├── certification/               # Certification readiness view
│   ├── dashboard/                   # DashboardView, SessionCard, WeeklyReviewModal, CatchUpModal
│   ├── evaluations/                 # RAG & Agent Evaluation Lab
│   ├── journal/                     # Study Journal & Resource Manager
│   ├── layout/                      # AppShell (workspace sidebar + floating Quick Add)
│   ├── modals/                      # QuickAddModal, GlobalSearchModal, StudyTimerModal
│   ├── projects/                    # Projects & Capstone view
│   ├── providers/                   # TrackerProvider (Dexie state, timer, CRUD)
│   ├── revision/                    # Weak Topics & Revision Queue view
│   ├── settings/                    # Settings & Backup view
│   ├── shared/                      # Priority, Technology, Status badges
│   ├── timer/                       # Full Study Timer page
│   └── ui/                          # Reusable UI primitives
├── lib/
│   ├── backup-schema.ts             # Zod schema for JSON backup validation
│   ├── calculations.ts              # Pure metrics, streaks, catch-up & achievement calculations
│   ├── curriculum-seed.ts           # Exact 17-week / 101-session curriculum + capstone + cert seed
│   ├── db.ts                        # Versioned Dexie.js IndexedDB store & backup helpers
│   └── utils.ts                     # Classname & duration formatting helpers
└── types/
    └── tracker.ts                   # Domain TypeScript interfaces
```

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing & Verification

```bash
npm test
npm run lint
npm run build
```

## Deploying to Vercel (with Optional Free Supabase Sync)

The app works immediately on Vercel with **zero database setup** using browser IndexedDB. If you also want automatic multi-device sync using **Supabase Postgres (Free Tier)** without any login/signup screens:

### 1. Create the Table in Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the contents of `supabase/schema.sql`, and click **Run**:
   ```sql
   create table if not exists public.tracker_snapshots (
     id text primary key,
     payload jsonb not null,
     schema_version integer not null default 1,
     updated_at timestamptz not null default now()
   );

   alter table public.tracker_snapshots enable row level security;
   revoke all on table public.tracker_snapshots from anon, authenticated;
   grant select, insert, update, delete on table public.tracker_snapshots to service_role;
   ```

### 2. Copy Your Supabase Credentials
In Supabase Dashboard → **Project Settings → API Keys**:
- **Project URL** → `SUPABASE_URL` (or `NEXT_PUBLIC_SUPABASE_URL`)
- **Secret key** (`sb_secret_...`) or **Legacy `service_role` key** (`eyJ...`) → `SUPABASE_SECRET_KEY` (keep this server-only; do **not** use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, because RLS intentionally blocks public/anon access)

### 3. Add Environment Variables
- **For Local Dev**: create `.env.local` in the project root (copy `.env.example`):
  ```env
  SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
  SUPABASE_SECRET_KEY=sb_secret_your_secret_key
  SYNC_PASSKEY=choose-a-personal-passphrase
  ```
- **For Vercel**: go to **Vercel Project → Settings → Environment Variables** and add `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `SYNC_PASSKEY`, then redeploy.

### 4. Connect in the App
Open **Settings → Supabase Cloud Sync**, enter your `SYNC_PASSKEY`, and click **Save Passkey & Test**, then **Push Local → Supabase**.

