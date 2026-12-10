# BiOn — Personal Life Management Workspace

BiOn is an offline-first personal life management web app built with AI-assisted vibe coding and deployed as an installable Progressive Web App (PWA).

**No sign-up, no server database, and no tracking.** Just open the deployed URL and start using it immediately — all your data stays privately inside your own device's browser storage (`IndexedDB`).

<p align="center">
  <img width="1892" height="900" alt="BiOn Dashboard Preview" src="https://github.com/user-attachments/assets/c001d915-1ac3-4232-b713-7e820e13b198" />
</p>

---

## Live App

> **Live URL:** [https://bion-mm.pages.dev/](https://bion-mm.pages.dev/)

Copy and open the URL directly in your browser to start using BiOn right away on mobile or desktop.

---

## Key Features

- **Dashboard** — Daily overview of your schedule, tasks, study hours, habits, monthly finance summary, and upcoming deadlines.
- **Calendar & Reminders** — Day/Week/Month views, recurring events, multi-day spans, and local browser/in-app reminders.
- **Tasks** — Inbox, Today, Upcoming, and Completed queues with priorities, subtasks, due dates, and calendar linking.
- **Study Tracker** — Flip-clock stopwatch & Pomodoro timer, subject progress tracking, and study session logs.
- **Finance & Budgets** — Income/expense ledger, monthly category budgets, and multi-currency formatting (`JPY`, `MMK`, `KRW`, `THB`, `USD`, `EUR`).
- **Habits** — Daily, weekday, and weekly habit tracking with current/best streaks and consistency rates.
- **Personal Journal** — Distraction-free long-form writing with mood tracking and daily reflection prompts (`What I learned` / `What I should improve`).
- **Goals & Projects** — Long-term goals paired with milestone-based projects and automatic progress calculation.
- **Analytics** — Interactive charts for productivity, study hours by subject, and 6-month income vs. expenses.
- **Privacy & Encrypted Backups** — Export and restore your entire workspace as plain `.json` or password-locked **AES-256-GCM** encrypted `.json` backups.

---

## How to Install & Use on iPhone (iOS)

1. Open the deployed URL in **Safari** *(do not use in-app browsers like Messenger or Telegram)*.
2. **Add to Home Screen first** before entering your data:
   - Tap the **Share** button (square with an upward arrow).
   - Scroll down and tap **Add to Home Screen** → **Add**.
3. Close Safari and **always open BiOn from the Home Screen app icon**.
   - *Why?* On iOS, Safari and a Home Screen web app use separate local storage. Opening from the Home Screen icon keeps your data in one place and allows full-screen offline use.
4. **Back up regularly:** Go to **Settings → Export Backup** (optionally set an encryption password) and save the `.json` file to **Files / iCloud Drive** so you can restore anytime if you switch phones or clear device data.

## How to Install on Desktop / Android

- Open the URL in **Chrome** or **Edge** and click the **Install App** button in the top bar (or Settings), or click the install icon in the browser address bar.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **State & Forms:** Zustand, React Hook Form, Zod
- **Local Storage & Offline:** Dexie (IndexedDB), `vite-plugin-pwa` (Workbox), Web Crypto API (`PBKDF2-SHA256` + `AES-GCM`)
- **Charts & Icons:** Recharts, Lucide React, Motion

---

## Local Development

```bash
npm install
npm run dev
