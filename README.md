# 36-Yamkeshwar Electoral Intelligence (2022–2027)

A full-stack **React 19 + Tailwind CSS v4 + Bun.js + SQLite** Progressive Web App (PWA) and **Android Trusted Web Activity (TWA)** dashboard for **36-Yamkeshwar Assembly Constituency** (02-Garhwal PC, Pauri Garhwal, Uttarakhand).

---

## Stack

- **Runtime & Backend**: [Bun](https://bun.sh) (`Bun.serve` REST API + `bun:sqlite` WAL database)
- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Recharts, Lucide React
- **Offline / PWA**: `vite-plugin-pwa` (Workbox Service Worker precaching app shell + Form-20 JSON datasets, with `localStorage` fallback when offline)
- **Mobile Packaging**: Android TWA (`twa-manifest.json`, `/.well-known/assetlinks.json`, `@bubblewrap/cli`)

---

## Features

- **Modular React Architecture**:
  - `src/components/OverviewTab.jsx` — 8-Cluster vote comparison & strategy tier breakdown
  - `src/components/SimulatorTab.jsx` — 2027 Win Simulator with **SQLite-persisted Scenarios**
  - `src/components/SirTab.jsx` — 8.4% SIR voter deletion vulnerability model
  - `src/components/BoothsTab.jsx` — 175-Booth Explorer with field-verification badges
  - `src/components/BoothModal.jsx` — 2022 vs 2024 breakdown + **Field Worker SIR & Form-6 Log** (saved in `bun:sqlite`)
  - `src/components/PatternsTab.jsx` — Data-backed 2027 White & Hardball playbook
- **Bun.js REST API (`server/index.js`)**:
  - `GET /api/health` — Server runtime & dataset status
  - `GET /api/election-data` — Form-20 combined dataset (`?cluster=`, `?q=`)
  - `GET /api/booths/:sno` — Booth detail + saved field note
  - `GET | POST | DELETE /api/field-notes` — Field worker SIR/Form-6 logs in `bun:sqlite`
  - `GET | POST | DELETE /api/scenarios` — Saved 2027 Win Simulator scenarios in `bun:sqlite`

---

## Local Development (Full-Stack with Bun)

```bash
bun install
bun run dev
```

This runs both the **Bun API server** (`http://localhost:3001`, hot-reloaded) and **Vite HMR** (`http://localhost:5173` with `/api` proxied to Bun).

### Production Build & Start

```bash
bun run build
bun run start
```

`bun run start` serves both the `/api/*` endpoints and the built `dist/` PWA bundle from a single Bun process.

---

## Building the Android TWA Mobile App (`.apk` / `.aab`)

1. Deploy the web app (e.g., Vercel or a Bun server host).
2. Run `bun run twa:init` to scaffold `./twa` from `twa-manifest.json`.
3. Inside `./twa`, run `bunx @bubblewrap/cli build` to generate the `.apk` and `.aab`.
4. Add your keystore's SHA-256 fingerprint to `public/.well-known/assetlinks.json` and redeploy.
