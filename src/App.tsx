import { Bell, X } from 'lucide-react';
import { AnalyticsView } from '@/src/components/analytics/AnalyticsView';
import { CalendarView } from '@/src/components/calendar/CalendarView';
import { DashboardView } from '@/src/components/dashboard/DashboardView';
import { FinanceView } from '@/src/components/finance/FinanceView';
import { GoalsView } from '@/src/components/goals/GoalsView';
import { HabitsView } from '@/src/components/habits/HabitsView';
import { JournalView } from '@/src/components/journal/JournalView';
import { AppShell } from '@/src/components/layout/AppShell';
import { SettingsView } from '@/src/components/settings/SettingsView';
import { StudyView } from '@/src/components/study/StudyView';
import { TasksView } from '@/src/components/tasks/TasksView';
import { useDatabaseSync } from '@/src/hooks/useDatabaseSync';
import { useLocalReminders } from '@/src/hooks/useLocalReminders';
import { useAppStore } from '@/src/stores/useAppStore';

export default function App() {
  const { isReady, initError, settings } = useDatabaseSync();
  const activeModule = useAppStore((s) => s.activeModule);
  const { activeReminders, dismissReminder } = useLocalReminders(settings);

  if (!isReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50 text-slate-600 dark:bg-[#0b0d11] dark:text-slate-400 text-sm">
        Opening local workspace...
      </div>
    );
  }

  return (
    <AppShell settings={settings}>
      {initError ? (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
          IndexedDB initialization warning: {initError}
        </div>
      ) : null}

      {activeReminders.length > 0 ? (
        <div className="mb-4 space-y-2">
          {activeReminders.map((rem) => (
            <div
              key={rem.id}
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs text-indigo-800 dark:text-indigo-200"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Bell className="h-4 w-4 shrink-0 text-indigo-500" />
                <div className="min-w-0">
                  <span className="font-semibold">{rem.title}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{rem.detail}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissReminder(rem.id)}
                aria-label="Dismiss reminder"
                className="p-1 rounded-lg hover:bg-indigo-500/20 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {activeModule === 'dashboard' ? (
        <DashboardView settings={settings} />
      ) : activeModule === 'calendar' ? (
        <CalendarView settings={settings} />
      ) : activeModule === 'tasks' ? (
        <TasksView settings={settings} />
      ) : activeModule === 'study' ? (
        <StudyView settings={settings} />
      ) : activeModule === 'finance' ? (
        <FinanceView settings={settings} />
      ) : activeModule === 'habits' ? (
        <HabitsView settings={settings} />
      ) : activeModule === 'journal' ? (
        <JournalView settings={settings} />
      ) : activeModule === 'goals' ? (
        <GoalsView settings={settings} />
      ) : activeModule === 'analytics' ? (
        <AnalyticsView settings={settings} />
      ) : (
        <SettingsView settings={settings} />
      )}
    </AppShell>
  );
}
