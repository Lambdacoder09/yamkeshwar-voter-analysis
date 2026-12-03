# 36-Yamkeshwar Electoral Intelligence (2022–2027)

A modern **Progressive Web App (PWA)** and **Android Trusted Web Activity (TWA)** ready electoral intelligence dashboard for **36-Yamkeshwar Assembly Constituency** (02-Garhwal PC, Pauri Garhwal, Uttarakhand).

Built from verified Form-20 booth-level election datasets (2022 Uttarakhand Assembly & 2024 Lok Sabha), featuring an interactive 2027 Win Simulator, SIR Voter Deletion Risk tracker, 175-Booth Explorer, and offline-first mobile UX.

---

## Features

- **Overview & Clusters**: Booth-level performance breakdown across constituency clusters and strategy tiers (`Core Fortress`, `High-Priority Swing`, `High-Volume Battleground`, `BJP Stronghold`).
- **2027 Win Simulator**: Real-time interactive model covering 2024 turnout recovery, Others/NOTA consolidation, swing booth targets, stronghold margin shaving, and SIR Form-6 re-inclusion.
- **SIR Risk & Seats**: Tracks booths with high SIR voter deletion exposure and narrow 2022 margins.
- **175 Booth Explorer**: Searchable, sortable, filterable table of all 175 booths (English + Devanagari) with drill-down modal comparing 2022 vs 2024 Form-20 numbers.
- **Offline-First PWA**: Pre-caches the app shell and all JSON datasets (`yamkeshwar_combined.json`, `yamkeshwar_2022.json`, `yamkeshwar_2024.json`) via Workbox so field workers can use the app in zero-network hill regions.
- **Mobile & TWA Ready**: Bottom navigation bar on mobile, safe-area inset support, installable PWA prompt, app shortcuts, and Android Digital Asset Links (`/.well-known/assetlinks.json`).

---

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Recharts, Lucide React
- **PWA / Offline**: `vite-plugin-pwa` (Workbox Service Worker + Web App Manifest)
- **Mobile Packaging**: Android Trusted Web Activity (TWA) via `@bubblewrap/cli`
- **Data Pipeline**: Python scripts (`scripts/`) generating verified JSON in `public/data/`
- **Deployment**: Vercel (`vercel.json`) + GitHub Actions CI

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Building the Android TWA Mobile App (`.apk` / `.aab`)

This project is pre-configured for **Google Play / Android TWA** via `twa-manifest.json` and `public/.well-known/assetlinks.json`.

1. **Deploy the web app** (e.g. to Vercel at `https://yamkeshwar-voter-analysis.vercel.app` or your custom domain — update `twa-manifest.json` if using a different host).
2. **Initialize the Android TWA project**:
   ```bash
   npm run twa:init
   ```
3. **Build the signed `.apk` and `.aab`**:
   ```bash
   cd twa
   npx @bubblewrap/cli build
   ```
4. **Configure Digital Asset Links** (removes the browser URL bar in Android):
   - Copy the SHA-256 fingerprint from your Android keystore (`keytool -list -v -keystore twa/android.keystore`).
   - Paste it into `public/.well-known/assetlinks.json` replacing `REPLACE_WITH_YOUR_RELEASE_KEYSTORE_SHA256_FINGERPRINT`.
   - Redeploy so `https://<your-domain>/.well-known/assetlinks.json` serves the updated fingerprint.

---

## Project Structure

```
├── .github/workflows/ci.yml   # Automated build & PWA artifact verification
├── public/
│   ├── .well-known/
│   │   └── assetlinks.json    # Android TWA Digital Asset Links template
│   ├── data/                  # Verified 2022, 2024 & combined Form-20 JSON
│   └── icons/                 # PWA & TWA icons (192, 512, maskable, apple-touch)
├── scripts/                   # Python PDF-to-JSON extraction & pattern analysis
├── src/
│   ├── components/
│   │   └── MobileNavAndPwa.jsx # Mobile bottom nav, offline badge & install prompt
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── twa-manifest.json          # Bubblewrap TWA configuration
├── vercel.json                # Vercel routing & PWA/TWA headers
└── vite.config.js             # Vite + Tailwind + VitePWA Workbox config
```
