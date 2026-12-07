<div align="center">

# LOCKED IN

**Apple-inspired Personal Command Center for FY BCA Exam Sprint, Fat-Loss Cut & Daily Discipline**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-FF0055?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Supabase](https://img.shields.io/badge/Supabase-Realtime_Sync-3ECF8E?style=for-the-badge&logo=supabase&logoColor=black)](https://supabase.com/)

</div>

---

## Overview

**LOCKED IN** is a responsive, mobile-first + desktop SaaS-grade personal operating system built to manage an intensive **MIT-WPU FY BCA** exam sprint alongside a structured **body recomposition / fat-loss cut**, daily supplement stack, and hostel schedule — with **real-time cross-device sync** between Mac and iPhone.

Designed with an OLED dark-mode glassmorphic aesthetic, spring-physics transitions, concentric Apple Watch-style activity rings, and zero-friction 1-tap logging.

---

## Key Features

### 1. Executive Dashboard & Live Analytics (`OverviewTab`)
- **Apple Watch Concentric Rings:** Real-time animated SVG progress rings for **Calories (2,100 kcal)**, **Protein (180g)**, and **Deep Study Sprint (9h/day)**.
- **1-Tap Quick Log Strip:** Instant logging for `+500 ml Water`, `+SuperYou Scoop (+24g P)`, `+1h Study Block`, and daily body weight.
- **4 Interactive Recharts Graphs:**
  - **Weight Trajectory → China Trip:** Tracks actual logged weight against the projected fat-loss curve (`100 kg → 98 kg → 84.5 kg`).
  - **7-Day Calories & Protein:** Dual bar chart tracking daily intake vs. cut targets.
  - **7-Day Study Sprint:** Area chart measuring daily deep focus hours against the 9h/day target.
  - **80/20 Exam Readiness:** Live unit/topic completion progress across all 4 subjects.

### 2. Daily Timeline & iPhone Lock-Screen Reminders (`ScheduleTab`)
- **Zero-Friction Day Structure:** Front-loads all **9 hours of study** between `08:15 AM – 07:00 PM`, freeing `07:00 PM – 11:00 PM` for gym + healthy dinner, with a strict `11:30 PM` hostel in-time and `12:00 AM` lights-out.
- **Live `NOW` Highlight:** Automatically highlights the active time block.
- **1-Tap Apple Calendar Sync (`.ics`):** Exports recurring daily reminders (Creatine, 2:00 PM Caffeine Cutoff, Study Blocks, 11:15 PM Hostel In-Time Warning) and all 4 exam venue-report alarms (`9:30 AM`) directly into **iPhone Apple Calendar** for native lock-screen alerts.

### 3. Nutrition, Hydration, Supplements & Gym (`FitnessTab`)
- **Macro Dashboard:** Live progress bars for Calories (`2,100`), Protein (`180g`), Carbs (`200g`), and Fats (`65g`).
- **Eat-Out Presets + Custom Logger:** 1-tap logging for high-protein meals (Boiled Eggs + SuperYou, Tandoori Chicken, Calib/Grilled Chicken, Shawarma Plate).
- **Hydration & Supplement Stack:** 4.5L water tracker + daily checklist for Creatine (`5g`), SuperYou Yeast Protein, Omega-3 Fish Oil, Electrolytes/ORS, and Isabgol.
- **Gym Session Logger:** Log training split, lift duration, post-lift incline walk minutes, and top sets.

### 4. MIT-WPU FY BCA Exam Sprint (`ExamsTab`)
- **Live Exam Countdowns:** Real-time timers for:
  - `BCA10100` — Introduction to Digital Electronics (Dec 17)
  - `DCA10010` — C Programming (Dec 19)
  - `BCA10110` — Probability and Statistics (Dec 21)
  - `DCA20010` — Database Management System (Dec 23)
- **Deep Focus Timer:** Built-in `25m / 50m / 90m` timer that automatically logs completed sessions into today's study hours.
- **80/20 Pass-Guarantee Checklists:** Pre-loaded syllabus units with `High ROI` tags and inline topic creation.

### 5. Cross-Device Cloud Sync & Automatic Day Rollover (`StoreContext`)
- **Offline-First + Realtime Sync:** Uses `localStorage` for instant zero-latency state and syncs across Mac and iPhone in real time via **Supabase Postgres + Realtime** using a shared Sync Key.
- **Automatic Midnight Rollover:** Archives each completed day into `dailyHistory` and resets daily counters (`waterMlToday`, `studyMinutesToday`, `schedule`, `supplements`) at midnight while preserving weight logs, gym history, and exam progress.
- **JSON Backup:** 1-click full state export from the sidebar.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 19 + TypeScript 5.8 + Vite 6 |
| **Styling** | Tailwind CSS v4 (OLED Dark Glassmorphism) |
| **Animations** | Framer Motion 12 (Spring Physics & `layoutId` transitions) |
| **Charts** | Recharts 2 + Custom Animated SVG Activity Rings |
| **Icons** | Lucide React |
| **Cloud Sync** | Supabase JS v2 (Postgres + Realtime) + `localStorage` |
| **Mobile PWA** | Web App Manifest + iOS Standalone Support + `.ics` Calendar Export |

---

## Project Structure

```text
lockedin/
├── public/
│   └── manifest.json          # iOS/Android PWA standalone manifest
├── src/
│   ├── components/
│   │   ├── AppleRings.tsx     # Concentric SVG activity rings
│   │   ├── OverviewTab.tsx    # Executive dashboard & 4 Recharts graphs
│   │   ├── ScheduleTab.tsx    # Daily timeline, reminders & .ics export
│   │   ├── FitnessTab.tsx     # Macros, meals, hydration, supplements & gym
│   │   └── ExamsTab.tsx       # Exam countdowns, focus timer & 80/20 syllabus
│   ├── context/
│   │   └── StoreContext.tsx   # State, day rollover & Supabase Realtime sync
│   ├── data/
│   │   └── initialData.ts     # Production baseline, presets & FY BCA syllabus
│   ├── lib/
│   │   └── supabase.ts        # Supabase client initialization
│   ├── App.tsx                # Responsive shell (Desktop sidebar + iOS bottom bar)
│   ├── types.ts               # TypeScript interfaces
│   └── index.css              # Glassmorphism & typography utilities
├── .env.example               # Supabase environment template
├── supabase-schema.sql        # One-shot SQL setup for cloud sync
└── package.json
```

---

## Quick Start

### 1. Install & Run Locally
```bash
pnpm install
pnpm run dev --port 5173
```
Open `http://localhost:5173` on desktop or your local network IP on mobile.

### 2. Enable Cross-Device Cloud Sync (Free via Supabase)
1. Create a free project on [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the contents of [`supabase-schema.sql`](./supabase-schema.sql).
3. Copy `.env.example` to `.env` and add your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Restart the dev server (or deploy to **Vercel / Netlify / Cloudflare Pages** with those same 2 environment variables).
5. Use the same **Sync Key** (default: `fy-bca-main`) in the **Cloud Sync** modal on both your Mac and iPhone.

### 3. Install on iPhone
1. Open your deployed HTTPS URL in **Safari**.
2. Tap **Share → Add to Home Screen** to launch full-screen like a native app.
3. In the **Schedule** tab, tap **`iPhone Cal (.ics)`** to add all daily alerts and exam alarms to Apple Calendar.
