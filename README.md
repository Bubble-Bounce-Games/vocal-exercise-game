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
- Prisma + SQLite (sessions)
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

## Project conventions

See [`AGENTS.md`](./AGENTS.md) for path rules, commit format, versioning routine,
and secrets handling.

## License

See [`LICENSE`](./LICENSE).
