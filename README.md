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
- `src/components/Navbar.jsx` — Wordmark, 3-tab navigation, prototype notice, and clickable live UPI wallet pill.
- `src/components/WalletDrawer.jsx` — Slide-over UPI ledger with preset top-ups (`+₹100`/`+₹200`/`+₹500`), session spend/savings, and transaction history.
- `src/components/Toast.jsx` — Bottom-right notification banner for instant action feedback.
- `src/components/RentTab.jsx` — Tab 1: workload recommender, 1-click quick launch, filter pills, sorting, side-by-side node comparison, session runs strip, and 5 GPU cards.
- `src/components/BookingModal.jsx` — Drag-and-drop script upload/sample picker, duration, add-ons, cloud savings estimate, and INR cost summary.
- `src/components/JobMonitor.jsx` — Live dual-line SVG loss/accuracy chart, hardware gauges, speed switch, log filtering, disconnect recovery, and weights manifest download.
- `src/components/HostTab.jsx` — Tab 2: idle sharing toggle, live thermal cutoff test, interactive 24-hour schedule, monthly side-income estimator, and expandable payout ledger.
- `src/components/SimulationTab.jsx` — Interactive campus routing simulation with animated topology map, clickable Wi-Fi drop failover, Exam-Week surge button, and filterable scheduler log.
- `src/components/PricingTab.jsx` — Tab 3: interactive 4-step workflow explorer with auto-play walkthrough, semester savings calculator, comparison table, and actionable bundles.
- `src/components/Footer.jsx` — Prototype disclosure and founding team credits.

## Deployment (Vercel)

This repository includes `vercel.json` for single-page routing. Push to GitHub and import the repository in Vercel using the default **Vite** preset (`npm run build`, output directory `dist`).

