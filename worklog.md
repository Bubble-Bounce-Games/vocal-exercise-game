# Vocalis — 9-Minute Daily Vocal Training — Worklog

## Project Status Description / Assessment

**Status: ✅ Stable, fully functional, browser-verified. Phase 5 features added (PWA).**

Vocalis is a mobile-first Next.js 16 web app implementing the 9-minute daily vocal
training routine. Design inspiration: `animmasterlib.dev/scroll` (scroll-driven
parallax/reveal animations via framer-motion, glassmorphism, ambient gradient blobs,
warm dark palette — amber/rose/teal, no blue/indigo).

This round (webDevReview cron, round 5) added **4 more features** from the next-phase
roadmap (PWA/installable, keyboard shortcut discovery overlay, goal presets, daily
exercise variation tips). The app is now installable as a phone app. Zero console
errors, clean lint, both dark and light themes supported.

### Tech stack
- Next.js 16 (App Router) + TypeScript 5 + Tailwind CSS 4
- shadcn/ui (New York) + Lucide icons + framer-motion + recharts
- zustand + persist · TanStack Query · Prisma + SQLite
- Web Audio API (3 chime tones) · Screen Wake Lock API · next-themes
- **PWA**: web manifest + service worker + app icons (new this round)

## Current Goals / Completed Modifications / Verification Results

### Phase 5 — new features delivered this round

1. **PWA / installable** — the app can now be installed as a standalone phone app.
   - Web manifest (`src/app/manifest.ts`): name, short_name, description, start_url,
     standalone display, warm theme/background colors, 3 icons (192/512 any + 512
     maskable).
   - Service worker (`public/sw.js`): network-first for navigations, cache-first for
     static assets, registered only in production via `ServiceWorkerRegister` component.
   - App icons: generated a 1024×1024 AI icon (warm amber/rose/teal waveform on dark),
     resized to 192/512/180 (apple-touch) via sharp.
   - Layout metadata updated: `manifest`, `appleWebApp`, `icons` links.
   *(new: `manifest.ts`, `public/sw.js`, `public/icon-{192,512,1024}.png`,
   `public/apple-touch-icon.png`, `src/components/vocal/sw-register.tsx`)*

2. **Keyboard shortcut discovery overlay** — a "?" (Keyboard icon) button in the
   player top bar opens a modal listing all 4 shortcuts (Space/N/R/Esc) with
   descriptions and kbd-styled keys. Closes via X, backdrop, or Escape. Hidden on
   the session-complete card. *(new: `src/components/vocal/shortcuts-help.tsx`;
   integrated into `exercise-player.tsx` top bar)*

3. **Goal presets** — three quick-set buttons (9m / 15m / 30m) below the daily goal
   slider. The active preset is highlighted in the accent color with `aria-pressed`.
   Clicking instantly sets the goal. *(updated `daily-goal-card.tsx`)*

4. **Exercise variation tips** — coaching cues now rotate daily. Each exercise has 3
   tip variants + 3 key-tip variants (in `vocal-data.ts`). A `getDailyVariantIndex()`
   helper picks the variant based on day-of-year, so the cues stay fresh across days.
   A "Today" badge (calendar icon) on the coaching cues section signals the rotation.
   *(updated `vocal-data.ts` with `tipVariants`/`keyTipVariants` + helpers;
   `exercise-player.tsx` uses `getDailyTips(ex)`/`getDailyKeyTip(ex)`)*

### Verification (agent-browser, all passed this round)
- Page loads with **zero console errors/warnings**; `bun run lint` clean.
- **PWA**: manifest served at `/manifest.webmanifest` (valid JSON with name/icons);
  icons served (200); sw.js served (200); `<link rel="manifest">` and
  `<link rel="apple-touch-icon">` present in `<head>`.
- **Shortcuts overlay**: clicked "?" button in player → modal opened ("Shortcuts /
  Player keyboard controls") listing Space/N/R/Esc with descriptions; Escape closed it.
- **Goal presets**: clicked "15m" → goal changed 9→15 min instantly; VLM confirmed
  "progress ring (100%) and quick preset buttons (9m/15m/30m), no visual issues".
- **Daily tips**: player showed rotated key tip "Hum first, then open. The buzz keeps
  the cords engaged..." (variant 2, not the default "Keep it smooth..."); coaching
  cues showed the rotated set ("Hum gently on 'mmm'...", "Trace the wave with your
  hand..."); "TODAY" badge visible next to "Coaching cues".

### Files created / modified this round
- **New**: `src/app/manifest.ts`, `public/sw.js`, `public/icon-{192,512,1024}.png`,
  `public/apple-touch-icon.png`, `src/components/vocal/sw-register.tsx`,
  `src/components/vocal/shortcuts-help.tsx`
- **Modified**: `src/app/layout.tsx` (manifest/appleWebApp/icons metadata +
  ServiceWorkerRegister), `src/lib/vocal-data.ts` (tipVariants/keyTipVariants +
  getDailyTips/getDailyKeyTip/getDailyVariantIndex helpers),
  `src/components/vocal/exercise-player.tsx` (ShortcutsHelp button in top bar,
  daily tips/keyTip, "Today" badge, Calendar icon import),
  `src/components/vocal/daily-goal-card.tsx` (goal preset buttons + cn import)

## Unresolved Issues / Risks / Next-Phase Priorities

### Operational note
- **After any Prisma schema change, restart the dev server.** `db:push` regenerates
  the Prisma client, but the running dev server caches the old client in memory.
- **Service worker only registers in production.** During dev (`NODE_ENV !== 'production'`)
  the SW is intentionally skipped to avoid stale-cache issues. To test installability,
  the app must be built and served in production mode.

### Minor (non-blocking)
- Wake Lock API unsupported in some browsers (Firefox); toggle disabled with label.
- Audio can't be heard in headless QA; `AudioContext.state` confirms activation.
- Daily tips use `new Date()` at render — safe because the player only renders after
  user interaction (never SSR-visible), but could cause a near-midnight hydration
  edge case if the dashboard ever rendered tips directly.

### Recommended next-phase work (for the next webDevReview cron)
1. **Breath pacer sound** — optional soft tick on each breath phase transition (reuse
   the shared `playChime` infra with a shorter, softer tone).
2. **Onboarding hint** — one-time coach mark pointing to "Practice settings" so new
   users discover the breath pacer / duration customization / chime tones.
3. **Weekly summary** — a weekly stats card (total minutes, streak, goal hit-rate)
   shown on the dashboard every Monday.
4. **Note editing** — allow editing a saved session's note after the fact.
5. **Install prompt** — a custom "Install Vocalis" banner/button that uses the
   `beforeinstallprompt` event (now that the PWA manifest is in place).
6. **Exercise variation tips on cards** — show a "today's cue" preview on the dashboard
   exercise cards, not just in the player.
7. **Sound on breath pacer** — soft tone on inhale vs exhale for eyes-closed practice.
8. **Stats export with goal data** — include daily goal hit-rate in the CSV/JSON export.

### How to verify the phase-5 features (quick QA script)
1. Load `/` → check `/manifest.webmanifest` is served (valid JSON with icons); verify
   `<link rel="manifest">` is in the `<head>`.
2. Begin a session → click the "?" (Keyboard) button in the top bar → overlay lists
   Space/N/R/Esc; press Escape to close.
3. Scroll to the Daily Goal card → click "15m" preset → goal changes to 15 min; the
   "15m" button is highlighted.
4. In the player, scroll to "Coaching cues" → a "TODAY" badge is shown; the cues are
   a rotated variant (not the default set); the key tip above is also today's variant.
