# PeerGPU — Campus Peer-to-Peer GPU Rental MVP

Interactive, 100% client-side React + Vite + Tailwind CSS prototype for **PeerGPU**, a campus peer-to-peer GPU rental platform where AI/ML students rent idle gaming laptops (RTX 3060 / 3070 / 4060+) from hostel peers, billed hourly in INR via UPI.

> **Interactive Campus MVP Prototype** — Simulated GPU job runner and UPI wallet for live demonstration. No login wall, backend server, or external database is required.

## Founding Team (B.Tech DSAI)

- Avanish Kesharwani
- Abhinav Bisen
- Dev Shukla
- Shreyashi Pandey
- Shreya Dewangan

## Local Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Updating Campus Data

All customizable content lives in a single file: **`src/data/campusData.js`**.
Search for `// TEAM EDIT:` inside that file to update:

- Hostel block labels and node IDs
- GPU models, VRAM, hourly rates (`₹/hr`), uptime scores, and statuses
- Wallet starting balance, top-up amount, priority queue fee, and exam bundle discount
- Host payout split (`82%` / `18%` default)
- Comparison table rows, prepaid bundles, and campus survey findings
- Team member names and program label

## Code Structure

- `index.html` — Page metadata, Inter and JetBrains Mono fonts, root mount element.
- `src/index.css` — Tailwind CSS v4 import and light-mode engineering color tokens.
- `src/data/campusData.js` — Single human-editable data store for the whole app.
- `src/App.jsx` — Holds shared state (active tab, UPI wallet, selected node, active training job).
- `src/components/Navbar.jsx` — Wordmark, 3-tab navigation, prototype notice, and live UPI wallet pill.
- `src/components/RentTab.jsx` — Tab 1: filter bar and grid of 5 campus GPU nodes.
- `src/components/BookingModal.jsx` — Script upload/sample picker, duration, add-ons, and INR cost summary.
- `src/components/JobMonitor.jsx` — Simulated monospace terminal, epochs 1/5–5/5, checkpointing, disconnect recovery, and manifest download.
- `src/components/HostTab.jsx` — Tab 2: idle sharing toggle, thermal/battery safety controls, monthly side-income estimator, and payout table.
- `src/components/PricingTab.jsx` — Tab 3: 4-step workflow diagram, comparison table, and prepaid bundles.
- `src/components/Footer.jsx` — Prototype disclosure and founding team credits.

## Deployment (Vercel)

This repository includes `vercel.json` for single-page routing. Push to GitHub and import the repository in Vercel using the default **Vite** preset (`npm run build`, output directory `dist`).

