# BiOn — Offline-First Personal Life Management Workspace

BiOn is a privacy-focused, offline-first personal productivity and finance workspace deployed as an installable Progressive Web App (PWA). Designed for seamless daily use across desktop and mobile without relying on cloud servers, user accounts, or external tracking.

**No sign-up, no backend database, and zero data tracking.** All personal data—schedules, tasks, study logs, habits, journals, and finances—is stored locally on your device using `IndexedDB`, with optional password-protected **AES-256-GCM** encrypted backups.

<p align="center">
  <img width="1896" height="857" alt="BiOn Desktop Dashboard" src="https://github.com/user-attachments/assets/c7d49b2c-1f15-407d-a447-cad8fc865735" />
</p>

<table align="center">
  <tr>
    <td align="center"><strong>Mobile PWA — Overview</strong></td>
    <td align="center"><strong>Mobile PWA — Modules</strong></td>
  </tr>
  <tr>
    <td align="center">
      <img width="320" alt="BiOn Mobile View 1" src="https://github.com/user-attachments/assets/ea09e998-b5c9-4e13-b6e0-d630c3dbb10b" />
    </td>
    <td align="center">
      <img width="320" alt="BiOn Mobile View 2" src="https://github.com/user-attachments/assets/778fb8e1-b691-4741-ac03-bb9ef2b1ac43" />
    </td>
  </tr>
</table>

---

## Live App & Instant Demo

> **Live URL:** [https://bion-mm.pages.dev/](https://bion-mm.pages.dev/)

- **1-Click Guest / Recruiter Preview:** Open the live app in your browser and click **"Try Demo"** on the dashboard to populate realistic sample data (finances, schedules, habits, and study logs) immediately, and **"Clear Demo"** anytime to reset the workspace.

---

## Engineering & Architecture Highlights

- **Local-First Persistence (`Dexie.js` / `IndexedDB`):** Built for instant offline read/write performance without network latency, featuring structured schema versioning and safe database migrations.
- **Client-Side Cryptography (`Web Crypto API`):** Exported workspace backups can be locked with a passphrase using `PBKDF2-SHA256` key derivation and `AES-256-GCM` authenticated encryption—ensuring sensitive financial and journal records remain unreadable without the password.
- **Runtime Data Integrity (`Zod`):** All imported backup payloads (`replace` or `merge` mode) and user form inputs are strictly validated at runtime to prevent corrupted state or schema mismatches.
- **iOS PWA Storage Isolation Handling:** Engineered with explicit onboarding and backup workflows tailored to iOS Safari/Home Screen storage boundaries.

---

## Key Features

- **Dashboard** — Unified daily overview of your schedule, tasks, study hours, habits, monthly finance summary, and upcoming deadlines.
- **Calendar, Holidays & Reminders** — Day/Week/Month views, recurring & multi-day events, built-in **US / Japan / Myanmar** public holiday calendars, local browser/in-app reminders (with sound & snooze), and `.ics` calendar export.
- **Tasks** — Inbox, Today, Upcoming, and Completed queues with priorities, subtasks, pinning, due dates/times, and calendar linking.
- **Study Tracker** — Flip-clock stopwatch & Pomodoro timer with fullscreen focus mode, subject progress tracking, and manual/timed session logs.
- **Finance, Recurring Rules & Budgets** — Income/expense ledger, auto-posting recurring income & expenses (daily/weekly/monthly/yearly with pause/resume), monthly category budgets, and multi-currency formatting (`JPY`, `MMK`, `KRW`, `THB`, `USD`, `EUR`).
- **Habits** — Daily, weekday, and weekly habit tracking with current/best streaks and consistency rates.
- **Personal Journal** — Distraction-free long-form writing with mood tracking, pinning, search/date filters, and daily reflection prompts (`What I learned` / `What I should improve`).
- **Goals & Projects** — Long-term goals paired with milestone-based projects, pinning, and automatic progress calculation.
- **Analytics** — Interactive charts for productivity, study hours by subject, and 6-month income vs. expenses.
- **Multilingual & Customizable Workspace** — Switch between **English**, **မြန်မာ (Burmese)**, and **日本語 (Japanese)**; Dark/Light/System themes; Quick Add (`+`) modal; custom category management; customizable 4-tab mobile bottom navigation bar; and 1-click **Try Demo / Clear Demo** mode for empty workspaces.
- **Privacy & Encrypted Backups** — Export and restore (`replace` or `merge`) your entire workspace as plain `.json` or password-locked **AES-256-GCM** encrypted `.json` backups.

---

## How to Install & Use

### iPhone (iOS)
1. Open [https://bion-mm.pages.dev/](https://bion-mm.pages.dev/) in **Safari** *(do not use in-app browsers like Messenger or Telegram)*.
2. **Add to Home Screen first** before entering your data:
   - Tap the **Share** button (square with an upward arrow).
   - Scroll down and tap **Add to Home Screen** → **Add**.
3. Close Safari and **always open BiOn from the Home Screen app icon**.
   - *Why?* On iOS, Safari and a Home Screen web app use separate local storage (`IndexedDB`). Opening from the Home Screen icon keeps your data persistent in one place and enables full-screen offline use.
4. **Back up regularly:** Go to **Settings → Export Backup** (optionally set an encryption password) and save the `.json` file to **Files / iCloud Drive** so you can restore anytime if you switch phones or clear device data.

### Desktop / Android
- Open the URL in **Chrome** or **Edge** and click the **Install App** button in the top bar (or Settings), or click the install icon in the browser address bar.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **State & Forms:** Zustand, React Hook Form, Zod
- **Local Storage & Offline:** Dexie (`IndexedDB`), `vite-plugin-pwa` (Workbox), Web Crypto API (`PBKDF2-SHA256` + `AES-GCM`)
- **Charts & Icons:** Recharts, Lucide React, Motion

---

## Local Development

```bash
npm install
npm run dev

npm run lint
npm run build
