# Vocalis — Daily Vocal Training

A focused, mobile-first **9-minute daily vocal training routine** web app built with Next.js 16.

Three exercises, three minutes each:

1. **Siren Technique** — vocal cord strength (a "bicep curl" for your voice)
2. **Lip Trills** — vocal placement (with creative-mode song tracking)
3. **Soft Palate Yawns** — resonance ("volume for free", no throat strain)

## Features

- **Routine player** with a circular SVG countdown timer ring, per-exercise visuals
  (animated siren wave, fluttering lips, yawning face), and a 3-segment session
  progress bar.
- **Completion chime** (Web Audio API) with 3 selectable tones (bell / bowl / ping)
  and a live preview button.
- **Breathing pacer** — a visual inhale/exhale guide with 3 modes (calm / energize /
  deep) and optional soft sound cues.
- **Keep-screen-awake** toggle (Screen Wake Lock API) so the timer keeps running.
- **Per-exercise duration customization** (30s–10min sliders) with live total updates.
- **Daily goal tracking** with a progress ring and quick presets (9m / 15m / 30m).
- **Session history & streaks** — saves sessions to SQLite (Prisma), shows a
  GitHub-style practice-calendar heatmap, day-streak, and totals. Export to CSV/JSON.
- **Session notes** — free-text "how did my voice feel today?" per saved session.
- **Keyboard shortcuts** — Space (start/pause), N (complete & next), R (reset), Esc
  (exit), with a discovery overlay.
- **Daily rotating coaching cues** — tips refresh each day to keep the routine fresh.
- **Dark / light theme** toggle, persisted.
- **PWA** — installable with offline support (web manifest + service worker).
- **Accessible** — `role="timer"` + `aria-live` countdown, sr-only announcements,
  keyboard navigation, focus-visible states.

## Tech stack

- Next.js 16 (App Router) + TypeScript 5 + Tailwind CSS 4
- shadcn/ui (New York) + Lucide icons
- framer-motion (scroll animations & micro-interactions) + recharts
- zustand + persist (client state) · TanStack Query (server state)
- Prisma + SQLite (dev) / PostgreSQL (AWS RDS) — sessions + daily records
- Web Audio API · Screen Wake Lock API · next-themes

## Getting started

```bash
bun install
cp .env.example .env          # then set DATABASE_URL (already a safe default)
bun run db:push               # create the SQLite schema
bun run dev                   # start the dev server on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Note:** `DATABASE_URL` uses a **relative path** (`file:./db/custom.db`) — never
> commit an absolute filesystem path (see `AGENTS.md`).

## Data model

- **`Session`** — one completed practice run (date, duration, note) + per-exercise breakdown (`SessionExercise`).
- **`DailyRecord`** — one row per practiced day (`date` is the primary key), aggregating `totalSec`, `sessions` count, `bestSec`, and `goalMet`. Upserted automatically whenever a session is saved, so **every practiced day is recorded and saved** independently of individual session rows.

## Deploying to AWS

The schema is PostgreSQL-compatible. To run on AWS:

1. **Provision a Postgres database** — e.g. Amazon RDS for PostgreSQL (or Aurora Serverless v2).
2. **Set the connection string** in your environment:
   ```
   DATABASE_URL=postgresql://<user>:<password>@<rds-host>:5432/vocalis?schema=public
   ```
3. **Switch the Prisma provider** in `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
4. **Create the schema**: `bun run db:push` (or `bun run db:migrate deploy` for managed migrations).
5. **Deploy the app** — Next.js standalone build on AWS App Runner / ECS / EC2 / Lambda (via SST or OpenNext). The API routes (`/api/sessions`, `/api/daily-records`) work the same against Postgres.
6. Store `DATABASE_URL` in AWS Secrets Manager / SSM and never commit it.

> The `DailyRecord` table makes per-day queries (streaks, heatmap, goal hit-rate) cheap and AWS-friendly — no full-table scans over sessions.

## Project conventions

See [`AGENTS.md`](./AGENTS.md) for path rules, commit format, versioning routine,
and secrets handling.

## License

See [`LICENSE`](./LICENSE).
