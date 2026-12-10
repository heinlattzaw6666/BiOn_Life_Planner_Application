import { Bell, Check, Clock, X } from 'lucide-react';
import { AnalyticsView } from '@/src/components/analytics/AnalyticsView';
import { CalendarView } from '@/src/components/calendar/CalendarView';
import { DashboardView } from '@/src/components/dashboard/DashboardView';
import { FinanceView } from '@/src/components/finance/FinanceView';
import { GoalsView } from '@/src/components/goals/GoalsView';
import { HabitsView } from '@/src/components/habits/HabitsView';
import { JournalView } from '@/src/components/journal/JournalView';
import { AppShell } from '@/src/components/layout/AppShell';
import { SettingsView } from '@/src/components/settings/SettingsView';
import { RemindersModal } from '@/src/components/shared/RemindersModal';
import { StudyView } from '@/src/components/study/StudyView';
import { TasksView } from '@/src/components/tasks/TasksView';
import { useDatabaseSync } from '@/src/hooks/useDatabaseSync';
import { useLocalReminders } from '@/src/hooks/useLocalReminders';
import { getTranslations } from '@/src/lib/i18n';
import { useAppStore } from '@/src/stores/useAppStore';
import type { AppLanguage } from '@/src/types/models';

function getStoredLanguageFallback(fallback: AppLanguage): AppLanguage {
  try {
    const v = localStorage.getItem('mylife-lang');
    if (v === 'en' || v === 'my' || v === 'ja') return v;
  } catch {
    // Ignore storage access errors
  }
  return fallback;
}

export default function App() {
  const { isReady, initError, settings } = useDatabaseSync();
  const activeModule = useAppStore((s) => s.activeModule);
  const { activeReminders, dismissReminder, snoozeReminder, completeCustomReminder } =
    useLocalReminders(settings);

  const t = getTranslations(isReady ? settings.language : getStoredLanguageFallback(settings.language));

  if (!isReady) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#f6f7f8] text-slate-600 dark:bg-[#090a0e] dark:text-slate-400 text-sm">
        {t.common.loadingWorkspace}
      </div>
    );
  }

  return (
    <AppShell settings={settings}>
      <RemindersModal settings={settings} />

      {initError ? (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300">
          {t.common.dbInitWarning} {initError}
        </div>
      ) : null}

      {activeReminders.length > 0 ? (
        <div className="mb-4 space-y-2">
          {activeReminders.map((rem) => (
            <div
              key={rem.id}
              role="status"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-blue-500/30 bg-blue-500/[0.08] px-4 py-2.5 text-xs text-blue-900 dark:text-blue-100"
            >
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <Bell className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5 sm:mt-0" />
                <div className="min-w-0">
                  <span className="font-semibold break-words">{rem.title}</span>
                  {rem.timeLabel ? (
                    <span className="ml-1.5 font-mono-num text-[11px] opacity-80">
                      ({rem.timeLabel})
                    </span>
                  ) : null}
                  <p className="mt-0.5 text-blue-800/90 dark:text-blue-200/90 whitespace-pre-wrap break-words">
                    {rem.detail}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => void snoozeReminder(rem, 10)}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-500/25 bg-white/70 dark:bg-white/[0.07] px-2.5 py-1 text-[11px] font-medium hover:bg-white dark:hover:bg-white/[0.12] cursor-pointer whitespace-nowrap"
                >
                  <Clock className="h-3 w-3" />
                  <span>{t.reminders.snooze10m}</span>
                </button>
                {rem.reminderId && !rem.isRecurringCustom ? (
                  <button
                    type="button"
                    onClick={() => void completeCustomReminder(rem)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    <Check className="h-3 w-3" />
                    <span>{t.reminders.markDone}</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => dismissReminder(rem.id)}
                  aria-label={t.common.dismissReminder}
                  className="p-1.5 rounded-lg hover:bg-blue-500/20 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div key={activeModule} className="animate-page-enter">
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
      </div>
    </AppShell>
  );
}
