# Water Service — Telegram Mini App

A Telegram Mini App for a team that maintains a network of drinking-water vending machines.
Servicers use it on their phones in the field: they claim tasks, fill in service reports with photos and
readings, record utility meters, and report problems. Admins manage machines, tasks, staff and
reference data from the same app.

It works together with a Telegram bot and a Node.js API (separate repository). The bot posts new tasks to
the servicers' group chat, and the mini-app is where the actual work gets done.

> **In production.** The app is used daily by a real service team. The UI is in Ukrainian; the code and
> comments are in English.

<!-- Screenshots: add 3–4 phone screenshots here, e.g. docs/screenshots/*.png -->

## Features

**Servicer**
- **My tasks**: tasks claimed from the group chat, with deadline, price and advice from the previous visit
- **Service report**: a multi-step form with metrics (with normal-range warnings), work done and result,
  machine condition, replaced components, up to 10 photos, and a plan for the next visit.
  The draft is autosaved
- **Machine card**: status, latest metrics, membrane wear vs. a new membrane, consumables due for
  replacement, service history, plan for this visit
- **Create a task** from a machine card; it is published to the group like an admin's task
- **Report a problem** with photos (🟡 / 🔴); the machine status is raised automatically
- **Meter readings** (electricity, water) once a month
- **My work**: monthly summary of completed work, on time vs. overdue, and earnings

**Admin**
- Machines: create and edit (SIM cards, consumables, membrane baseline), QR code sticker, delete
- Tasks: tabs by status with counters, assign / reassign / reopen / cancel
- Incidents reported by servicers: create a task from one or resolve it
- Staff: approve access requests, block / unblock, per-person monthly stats
- Reference data: metrics (units, normal ranges, order) and work types
- Settings: reminder timing and default task deadline

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19 with React Compiler, TypeScript, SCSS Modules |
| Build | Vite 8 (Rolldown) |
| Data | TanStack Query 5, `openapi-fetch` with types generated from the backend's OpenAPI spec |
| Routing | React Router (memory router) |
| Telegram | `@telegram-apps/sdk-react`: theme, safe areas, MainButton / BackButton, popups, CloudStorage |
| Quality | ESLint (typescript-eslint, react-hooks), strict TypeScript |

There is no UI kit: all components in `src/components/UI` are hand-written and styled from Telegram
theme variables, so the app follows the user's light or dark Telegram theme.

## Architecture

```mermaid
flowchart LR
  subgraph Telegram
    Group[Servicers' group chat]
    Bot[Telegram bot]
    App[Mini App<br/>this repo]
  end
  API[Node.js / Express API<br/>separate repo]
  DB[(MongoDB)]
  Sheets[(Google Sheets<br/>mirror for the office)]

  Bot -- "web_app buttons<br/>?screen=…" --> App
  Bot -- task posts, 'Claim' button --> Group
  App -- "REST + Authorization: tma &lt;initData&gt;" --> API
  Bot --- API
  API --- DB
  API -- sync --> Sheets
```

- **Authentication** uses Telegram `initData`. Every request sends `Authorization: tma <initData>`, and the
  backend verifies the HMAC signature. There are no passwords or tokens to store. A `401` triggers a
  re-check of the current user, and an expired session shows an "open via the bot" screen.
- **Typed API.** `npm run api:gen` generates `src/api/schema.d.ts` from the backend's `openapi.yaml`;
  `openapi-fetch` then type-checks every path, query param and body.
- **Deep links.** Bot buttons open the app with `?screen=task-new&machineId=…` and similar params, which
  are mapped to the initial route (`src/lib/entryParams.ts`).

## Engineering notes

A few problems that took more than the obvious solution:

- **Memory router.** Telegram has no address bar, and the URL hash is taken by launch params
  (`#tgWebAppData`). The app uses `createMemoryRouter` and tracks the entry screen, so Telegram's
  BackButton closes the app on the first screen and navigates back everywhere else.
- **Report drafts that survive.** Drafts are written to `localStorage` (instant) and mirrored to
  Telegram CloudStorage (survives a WebView reset or a different device) when it fits the 4 KB value
  limit. Cloud calls time out after 1.5 s, so a slow client never blocks the form. Drafts are versioned,
  so an incompatible old draft is ignored.
- **Photo uploads in the field.** Photos are compressed in the browser to ~1600 px JPEG before upload,
  upload in parallel with progress (XHR) right after selection, and the report waits only for
  in-flight uploads. Authorized images are loaded as blobs, because `<img src>` cannot send headers.
- **Admin code splitting.** Admin screens are lazy routes behind an `AdminRoute` guard, so servicers
  never download them.
- **Unsaved changes.** Forms ask for confirmation on BackButton and enable Telegram's closing
  confirmation while there are unsaved edits.
- **Dictionary keys from Ukrainian labels.** New work types get a camelCase key through
  transliteration ("Заміна фільтрів" → `zaminaFiltriv`), with a numbered retry on `409` conflicts.
- **Local development outside Telegram.** With `VITE_DEV_INIT_DATA` the app mocks the Telegram
  environment (theme palettes, native buttons rendered as HTML), so it runs in a normal browser.

## Project structure

```
src/
  api/          API client, generated OpenAPI types, TanStack Query hooks per resource
  app/          App shell: auth gate, router, layout, admin guard
  components/   Shared components; UI/ holds the base kit (Button, Cell, Input, Tabs…)
  constants/    Routes, limits mirrored from the backend schemas, labels
  hooks/        BackButton, leave confirmation, infinite scroll, authorized images…
  lib/          Telegram SDK wrapper, formatting (Kyiv time zone), drafts, image compression
  pages/        One folder per screen; page-specific components live next to the page
  styles/       Reset and global theme variables
```

Each component lives in its own folder: `Component.tsx`, `Component.types.ts`,
`Component.module.scss` and an `index.ts` re-export.

## Getting started

Requirements: Node.js 20.19+ or 22.12+ and a running backend (by default on `http://localhost:3000`).

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

To open the app in a normal browser, put an `initData` string into `VITE_DEV_INIT_DATA`. The backend can
generate one for a test admin or servicer. To test inside Telegram, expose the dev server through a tunnel
(ngrok, cloudflared) and set the tunnel URL as the bot's Mini App URL.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server; `/api` is proxied to `VITE_PROXY_TARGET` |
| `npm run build` | Type-check and production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript only |
| `npm run api:gen` | Regenerate API types from `../backend/openapi.yaml` |

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend URL for the production build |
| `VITE_PROXY_TARGET` | Where the dev server proxies `/api` |
| `VITE_DEV_INIT_DATA` | Dev only: `initData` to run outside Telegram |
