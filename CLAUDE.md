# CLAUDE: Daily Games Hub

## Project goal and overview

Daily Games Hub is a group-focused daily puzzle platform where friends compete on the same set of daily games. It is designed like a shared Wordle-style experience with one play per day, instant feedback, streaks, leaderboards, and group stats. The web app includes an engine for pluggable games, daily puzzle caching, cross-group play handling, and bonus scoring features such as daily doubles.

## Tech stack and architecture

- Root: Node.js scripts (`setup.js`, `dev.js`) orchestrate install and development for client/server.
- Client: React 18 + Vite + React Router + Tailwind CSS + Socket.IO client.
- Server: Node.js + Express + CORS + Socket.IO + Prisma + SQLite.
- Database: SQLite managed through Prisma with schema in `server/prisma/schema.prisma`.
- Server modules use ECMAScript modules (`type: module`).
- `prompts/` contains task/design prompt history and is not part of the runnable app.
- `daily-duel/` is a separate Expo React Native project scaffold included in the repo, but it appears independent of the main web hub.

## Folder structure explained

- `/client/`
  - React web app source.
  - `src/App.jsx` defines routes, protected pages, and global UI wrappers.
  - `src/lib/api.js` centralizes API calls to `/api/*`.
  - `src/components/` contains UI components and shared elements.
  - `src/games/` contains per-game player components and game registry.
  - `public/games/` holds per-game PNG illustrations served at `/games/<id>.png`. Must be populated manually — not committed to the repo.
  - Vite/Tailwind config files at root of client.

- `/server/`
  - Express API and runtime code.
  - `src/index.js` boots the API, Socket.IO, game registry, and static client serve.
  - `src/games/` contains the game engine, per-game modules, and game registration.
  - `src/routes/` contains API routers for users, groups, games, leaderboard, alliances.
  - `prisma/schema.prisma` defines SQLite models for users, groups, games, puzzles, submissions, alliances.
  - `package.json` includes scripts for dev, db setup, seed, and pregen puzzles.

- `/daily-duel/`
  - Independent Expo mobile app project with `app/`, `components/`, `hooks/`, and React Native dependencies.
  - Not integrated into the main daily-games-hub web app.

- `/prompts/`
  - Contains prompt history markdown files describing feature requests and design directions.

- Root files
  - `package.json` runs `setup.js`, `dev.js`, and starts the server.
  - `setup.js` installs server/client deps and initializes the database.
  - `dev.js` runs the server and client dev servers in parallel.
  - `render.yaml` describes Render deployment configuration.
  - `README.md` documents the product and usage.

## Coding conventions and patterns

- ESM import/export style across server and client.
- React Router-driven client navigation with protected routes via `RequireAuth`.
- Tailwind utility classes used widely for layout and styling. Dark theme uses `bg-[#0a0515]` base with `from-[#1a0d2e] via-[#0f0820]` gradients throughout.
- Central `api` helper wraps `fetch` with JSON parsing and error throwing.
- Server game engine pattern: each game exports a standard interface and registers in `server/src/games/index.js`.
- `normalizeScore` standardizes game scoring results, while game modules may return custom metadata.
- Daily puzzles are cached in SQLite via `DailyPuzzle` records and served to everyone consistently.
- Submission flow enforces one play per day per game and mirrors cross-group submissions.
- Production server serves built client assets from `client/dist` and falls back to `index.html` for deep links.
- Cross-platform scripts use `spawn` / `execSync` instead of shell `cd`, making Windows/Unix behavior consistent.
- Game illustrations: `GameSelector.jsx` maintains a `HAS_ILLUSTRATION` set. Games in the set render `/games/<id>.png`; others fall back to emoji. PNG files go in `client/public/games/`.
- **Do NOT set `text-white` on page-level wrapper divs** — it cascades into game Player components (which use white tile backgrounds and dark text), making game text invisible. Apply text colors explicitly per-element instead.

## Pages and routes

| Route | Component | Notes |
|---|---|---|
| `/` | `Home.jsx` | Sign-in screen (logged out) or lobby with Create/Join Group tiles (logged in) |
| `/join-group` | `JoinGroup.jsx` | Dedicated join page with 6-char code input, auto-formats as XXX-XXX |
| `/create-group` | `CreateGroup.jsx` | "Form Party" dark card design, ⚔️ icon, group name input, game selector |
| `/group/:groupId` | `GroupDashboard.jsx` | Group overview — dark theme |
| `/group/:groupId/games` | `DailyGames.jsx` | Daily puzzle play — dark theme; no `text-white` on root wrapper |
| `/group/:groupId/leaderboard` | `Leaderboard.jsx` | Group leaderboard — dark theme |
| `/group/:groupId/stats` | `PlayerStats.jsx` | Per-player stats — dark theme |
| `/group/:groupId/settings` | `GroupSettings.jsx` | Group settings — dark theme |
| `/group/:groupId/alliances` | `Alliances.jsx` | Alliance browser — dark theme, tab nav (Overview \| Alliances) |
| `/settings` | `Settings.jsx` | User settings — already dark |

## Navigation

- `NavBar` — sticky top bar, always dark (`bg-[#0a0515]/90 backdrop-blur-md`). Shows logo, streak badge, sound toggle, username, sign-out button. Breadcrumbs removed.
- `BottomNav` — fixed bottom bar, always visible (no `sm:hidden`). Tabs: HOME (`/`), SOCIAL (`/group/:groupId/alliances` when in group), RANKS (`/group/:groupId/leaderboard` when in group), SETTINGS (`/settings`). SOCIAL and RANKS are disabled when not inside a group context.
- All pages have `pb-20` bottom padding to clear the bottom nav (set in `App.jsx` wrapper div).

## UI design system

All pages use a consistent dark theme. Never mix light-theme `Card`, `Button`, `Badge`, `AppBackground`, or `ProgressBar` components from `ui/` into page layouts — use inline Tailwind dark classes instead.

### Colors
- **Page background**: `bg-[#0a0515]` with gradient overlay `from-[#1a0d2e] via-[#0f0820] to-[#0a0515]`
- **Background blobs** (optional): `absolute rounded-full bg-violet-600/10 blur-3xl` positioned decoratively
- **Cards**: `rounded-2xl border border-white/10 bg-white/[0.04] p-4` (or `p-5`)
- **Body text**: `text-white/60` or `text-white/50`
- **Muted/label text**: `text-white/40`
- **Heading text**: `text-white font-extrabold`

### Buttons
- **Primary (blue)**: `rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_-4px_rgba(59,130,246,0.6)] hover:bg-blue-400 active:scale-[0.98]`
- **Accent (violet)**: `rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-500`
- **Ghost/secondary**: `rounded-xl bg-white/10 px-3 py-1.5 text-sm font-semibold text-white/70 ring-1 ring-white/10 hover:bg-white/15 hover:text-white`
- **Danger**: `rounded-xl border border-rose-400/30 bg-rose-500/10 py-2.5 text-sm font-bold text-rose-300 hover:bg-rose-500/20`

### Badges (inline spans, no Badge component)
- **Success/emerald**: `rounded-md bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40 px-1.5 py-0.5 text-[10px] font-extrabold`
- **Warning/amber**: `rounded-md bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40 px-1.5 py-0.5 text-[10px] font-extrabold`
- **Danger/rose**: `rounded-md bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40 px-1.5 py-0.5 text-[10px] font-extrabold`
- **Neutral**: `rounded-md bg-white/10 text-white/60 ring-1 ring-white/20 px-1.5 py-0.5 text-[10px] font-bold`
- **Violet/accent**: `rounded-md bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/40 px-1.5 py-0.5 text-[10px] font-extrabold`

### Progress bars (inline, no ProgressBar component)
```jsx
<div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
  <div
    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400 transition-[width] duration-700 ease-out"
    style={{ width: `${pct}%` }}
  />
</div>
```

### Active nav pill
`bg-gradient-to-b from-violet-600 to-fuchsia-600`

### Game tiles in GameSelector
- Background: `bg-[#0d0d1a]` (both selected and unselected)
- Selected ring: `ring-blue-400 shadow-[0_0_24px_-4px_rgba(96,165,250,0.6)]`
- Radial halo: color hashed per game ID using `haloFor()` helper
- Images: `object-contain` with `drop-shadow(0 2px 8px rgba(139,92,246,0.4))` — no `mixBlendMode`

### Game tiles in GroupDashboard
- Unplayed: `bg-white/[0.04] ring-white/10`
- Submitted: `bg-emerald-500/10 ring-emerald-500/30`
- Daily double: `bg-amber-500/10 ring-amber-500/30`

### Game tabs in DailyGames
- Active: `bg-violet-600 text-white ring-violet-500 shadow-[0_4px_12px_-4px_rgba(139,92,246,0.5)]`
- Submitted: `bg-emerald-500/20 text-emerald-300 ring-emerald-500/30`
- Unplayed: `bg-white/[0.04] text-white/70 ring-white/10`

## Game illustrations

`client/src/components/GameSelector.jsx` `HAS_ILLUSTRATION` set controls which games show PNG logos.
PNG files must be placed manually in `client/public/games/<id>.png`.

Games with illustrations registered (files must exist):
- wordle, connections, emoji, higher-lower, flag-fragments, fake-fact, which-first, songless, set, anagram, precision-draw, sound-guess, capital, odd-one-out
- memory-grid, pixel-guess, category-blitz, true-false, reaction, number-sequence

**Important ID mapping** (game IDs differ from display names):
- "True or False" → `true-false.png`
- "Reaction Time" → `reaction.png`

## Components — dark theme status

| Component | Status | Notes |
|---|---|---|
| `NavBar.jsx` | ✅ Dark | Always dark glass header |
| `BottomNav.jsx` | ✅ Dark | Always visible, violet active pill |
| `BackButton.jsx` | ✅ Dark | `text-white/50 hover:text-white` |
| `GameSelector.jsx` | ✅ Dark | `bg-[#0d0d1a]` tiles, halo glow |
| `ProgressionCard.jsx` | ✅ Dark | Violet gradient level badge, inline progress bar |
| `PostGameSummary.jsx` | ✅ Dark | Emerald/rose/amber border tint card |
| `ShareResults.jsx` | ✅ Dark | Dark card with `bg-white/5` pre block |
| `ConfirmDialog.jsx` | ✅ Dark | `bg-[#1a0d2e]` modal with `backdrop-blur-sm` |
| `AppBackground.jsx` | ⚠️ Legacy | Light theme — not used in any page anymore |
| `Card.jsx` (ui/) | ⚠️ Legacy | Light theme — not used in dark pages |
| `Button.jsx` (ui/) | ⚠️ Legacy | Light theme — not used in dark pages |
| `Badge.jsx` (ui/) | ⚠️ Legacy | Light theme — not used in dark pages |
| `ProgressBar.jsx` (ui/) | ⚠️ Legacy | Light track — not used in dark pages |
| Game Player components | ⚠️ Own theme | Use white tile backgrounds with dark text — do not inherit `text-white` from parent |

## Pages — dark theme status

| Page | Status | Notes |
|---|---|---|
| `Home.jsx` | ✅ Dark | Sign-in + lobby |
| `JoinGroup.jsx` | ✅ Dark | Dedicated join page, auto-formats XXX-XXX |
| `CreateGroup.jsx` | ✅ Dark | "Form Party" design, ⚔️ icon, game selector |
| `GroupDashboard.jsx` | ✅ Dark | Hero gradient + dark glass cards throughout |
| `DailyGames.jsx` | ✅ Dark | **No `text-white` on root wrapper** — game Players use own text colors |
| `Leaderboard.jsx` | ✅ Dark | Dark table, violet tab buttons |
| `PlayerStats.jsx` | ✅ Dark | Stat tiles, rank callout, per-game bars |
| `GroupSettings.jsx` | ✅ Dark | Dark radios, danger zone rose tint |
| `Alliances.jsx` | ✅ Dark | Tab nav, alliance cards, create form |
| `Settings.jsx` | ✅ Dark | Was already dark before this session |

## Current state

- Full dark theme applied consistently across all pages and shared components.
- `JoinGroup.jsx` is a dedicated page (replaced `window.prompt()` in Home.jsx).
- `Alliances.jsx` fully redesigned with tab navigation (Overview | Alliances).
- `BottomNav` always visible; SOCIAL tab links to alliances when in a group.
- `NavBar` always dark glass; breadcrumbs removed; streak badge kept.
- `ConfirmDialog` is dark-themed modal.
- `ProgressionCard`, `PostGameSummary`, `ShareResults` all dark-themed.
- `client/public/games/` folder exists but PNG files must be added manually — not in repo.
- No explicit test suite or lint setup exists for the main web app.
- `render.yaml` is configured for Render free tier with local DB storage.

## Critical: DailyGames text inheritance

The game Player components (WordlePlayer, ConnectionsPlayer, etc.) use `bg-white` tile backgrounds with dark text (`text-slate-900`, `text-ink`). If any ancestor element sets `text-white`, the game text becomes invisible.

**Rule**: `DailyGames.jsx` root wrapper must NOT have `text-white`. All white text in that page must be applied explicitly per-element.

## Open questions / things to watch out for

- `client/public/games/` PNG files are not committed — must be manually placed on each machine.
- `render.yaml` currently points at `file:./dgh.db`; persistent deployment may require updating.
- No root-level test coverage.
- `daily-duel/` Expo app is present but disconnected from the web hub.
- Legacy light-theme ui/ components (`Card`, `Button`, `Badge`, `ProgressBar`, `AppBackground`) still exist in the codebase but are no longer imported by any dark-theme page. Safe to leave or remove later.

---

This document will be updated after every future change to keep the project state accurate.
