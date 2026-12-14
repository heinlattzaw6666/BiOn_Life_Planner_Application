import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Globe,
  GraduationCap,
  Pin,
  Plus,
  Wallet,
} from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { db, toggleTaskCompletion } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { doesReminderMatchDate, expandEventsForRange } from '@/src/lib/calendarUtils';
import {
  getHolidayLocalizedName,
  getHolidaysForDate,
  resolveHolidayCalendars,
} from '@/src/lib/holidays';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import {
  cn,
  formatCurrency,
  formatDisplayDate,
  formatShortDate,
  getAddDaysDateString,
  getCurrentMonthPrefix,
  getTimeBasedGreeting,
  getTodayDateString,
  isoToTimezoneDateString,
} from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type {
  AppSettings,
  CalendarEvent,
  CustomReminder,
  Habit,
  HabitLog,
  StudySession,
  TaskItem,
  Transaction,
} from '@/src/types/models';

interface DashboardViewProps {
  settings: AppSettings;
}

const DASHBOARD_CARD_SURFACE =
  'rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)] dark:border-white/[0.06] dark:border-t-white/10 dark:bg-zinc-900/60 dark:backdrop-blur-md dark:shadow-none';

const DASHBOARD_EMPTY_ACTION_CLASS =
  'mt-3.5 h-8 px-3 text-xs rounded-xl border-zinc-200/80 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.07] active:scale-[0.97] transition-all duration-150';

function MiniRing({
  percent,
  colorClass,
  icon,
}: {
  percent: number;
  colorClass: string;
  icon: React.ReactNode;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 14.5;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  return (
    <div className="relative h-9 w-9 shrink-0 inline-flex items-center justify-center">
      <svg className="h-9 w-9 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          strokeWidth="2.75"
          className="stroke-zinc-200 dark:stroke-zinc-800"
        />
        {clamped > 0 ? (
          <circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className={cn('transition-[stroke-dashoffset] duration-300', colorClass)}
          />
        ) : null}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {icon}
      </span>
    </div>
  );
}

export function DashboardView({ settings }: DashboardViewProps) {
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);
  const openRemindersModal = useAppStore((s) => s.openRemindersModal);
  const t = getTranslations(settings.language);
  const cat = (val: string) => translateCategory(settings.language, val);

  const today = getTodayDateString(settings.timezone);
  const nextWeek = getAddDaysDateString(today, 7);
  const currentMonth = getCurrentMonthPrefix(settings.timezone);

  const { data: events = [], isLoading: eventsLoading } = useLiveQuery<CalendarEvent[]>(
    () => db.events.toArray(),
    []
  );
  const { data: tasks = [], isLoading: tasksLoading } = useLiveQuery<TaskItem[]>(
    () => db.tasks.toArray(),
    []
  );
  const { data: studySessions = [] } = useLiveQuery<StudySession[]>(
    () => db.studySessions.toArray(),
    []
  );
  const { data: habits = [] } = useLiveQuery<Habit[]>(
    () => db.habits.filter((h) => !h.archived).toArray(),
    []
  );
  const { data: habitLogs = [] } = useLiveQuery<HabitLog[]>(
    () => db.habitLogs.where('date').equals(today).toArray(),
    [today]
  );
  const { data: transactions = [] } = useLiveQuery<Transaction[]>(
    () => db.transactions.toArray(),
    []
  );
  const { data: reminders = [] } = useLiveQuery<CustomReminder[]>(() => db.reminders.toArray(), []);

  const greeting = getTimeBasedGreeting(settings.timezone, settings.language);
  const formattedDate = formatDisplayDate(
    today,
    settings.dateFormat,
    settings.timezone,
    settings.language
  );

  // Expand single-day, multi-day, and recurring events across today..nextWeek
  const expandedWeekEvents = expandEventsForRange(events, today, nextWeek);

  // Today's schedule, holidays & custom reminders
  const todaysEvents = (expandedWeekEvents.get(today) ?? []).map((item) => item.event);
  const todaysHolidays = getHolidaysForDate(
    today,
    resolveHolidayCalendars(settings.holidayCalendars)
  );
  const todaysReminders = reminders
    .filter((r) => r.enabled && !r.completed && doesReminderMatchDate(r, today))
    .sort((a, b) => a.time.localeCompare(b.time));

  // Upcoming events (after today, within next 7 days)
  const upcomingEvents = Array.from({ length: 7 }, (_, i) => getAddDaysDateString(today, i + 1))
    .flatMap((dateStr) =>
      (expandedWeekEvents.get(dateStr) ?? []).map((item) => ({
        event: item.event,
        occurrenceDate: dateStr,
      }))
    )
    .slice(0, 5);

  // Today's tasks (assigned to today or due today, or completed today in configured timezone)
  const todaysTasks = tasks
    .filter(
      (item) =>
        item.status === 'today' ||
        item.dueDate === today ||
        (item.status === 'completed' &&
          isoToTimezoneDateString(item.completedAt, settings.timezone) === today)
    )
    .sort((a, b) => {
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (a.status !== 'completed' && b.status === 'completed') return -1;
      const aPinned = Boolean(a.pinned);
      const bPinned = Boolean(b.pinned);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      if (aPinned && bPinned && (a.pinnedAt ?? '') !== (b.pinnedAt ?? '')) {
        return (b.pinnedAt ?? '').localeCompare(a.pinnedAt ?? '');
      }
      const priorityRank = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityRank[a.priority] - priorityRank[b.priority];
    });

  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((item) => item.status === 'completed').length;
  const taskCompletionPct =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Study hours (current month)
  const monthlyStudyMinutes = studySessions
    .filter((s) => s.date.startsWith(currentMonth))
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const monthlyStudyHours = (monthlyStudyMinutes / 60).toFixed(1);
  const monthlyStudySessionsCount = studySessions.filter((s) =>
    s.date.startsWith(currentMonth)
  ).length;

  // Habit completion (today — intersected with non-archived habits so pct never exceeds 100%)
  const activeHabitIds = new Set(habits.map((h) => h.id));
  const activeHabitCount = habits.length;
  const completedHabitsToday = habitLogs.filter(
    (l) => l.completed && activeHabitIds.has(l.habitId)
  ).length;
  const habitCompletionPct =
    activeHabitCount > 0
      ? Math.min(100, Math.round((completedHabitsToday / activeHabitCount) * 100))
      : 0;

  // Monthly Income & Expenses
  const monthlyTransactions = transactions.filter((item) => item.date.startsWith(currentMonth));
  const monthlyIncome = monthlyTransactions
    .filter((item) => item.type === 'income')
    .reduce((acc, item) => acc + item.amount, 0);
  const monthlyExpenses = monthlyTransactions
    .filter((item) => item.type === 'expense')
    .reduce((acc, item) => acc + item.amount, 0);
  const monthlyNet = monthlyIncome - monthlyExpenses;

  // Upcoming Deadlines
  const recurringDeadlineEvents = events.filter(
    (ev) => ev.category === 'Important Deadline' && ev.recurrence !== 'none'
  );
  const expandedRecurringDeadlines = expandEventsForRange(
    recurringDeadlineEvents,
    today,
    getAddDaysDateString(today, 30)
  );
  const nextRecurringDeadlineMap = new Map<string, { title: string; date: string; id: string }>();
  for (const [dateStr, items] of Array.from(expandedRecurringDeadlines.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    for (const { event: ev } of items) {
      if (!nextRecurringDeadlineMap.has(ev.id)) {
        nextRecurringDeadlineMap.set(ev.id, {
          id: `ev-${ev.id}-${dateStr}`,
          title: ev.title,
          date: dateStr,
        });
      }
    }
  }

  const deadlineItems = [
    ...events
      .filter(
        (ev) =>
          ev.category === 'Important Deadline' &&
          ev.recurrence === 'none' &&
          ev.endDate >= today
      )
      .map((ev) => ({
        id: `ev-${ev.id}`,
        title: ev.title,
        date: ev.endDate,
        kind: t.dashboard.deadlineKind,
        module: 'calendar' as const,
      })),
    ...Array.from(nextRecurringDeadlineMap.values()).map((item) => ({
      id: item.id,
      title: item.title,
      date: item.date,
      kind: t.dashboard.deadlineKind,
      module: 'calendar' as const,
    })),
    ...tasks
      .filter((item) => item.status !== 'completed' && item.dueDate && item.dueDate >= today)
      .map((item) => ({
        id: `task-${item.id}`,
        title: item.title,
        date: item.dueDate as string,
        kind: `${t.dashboard.taskKindPrefix} · ${t.priorities[item.priority]}`,
        module: 'tasks' as const,
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Greeting Hero Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
            {formattedDate}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
            {greeting}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => openQuickAdd('task')}
            className="h-9 min-h-[36px] px-3.5 shadow-[0_1px_2px_rgba(37,99,235,0.28)] active:scale-[0.97] transition-all duration-150"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.dashboard.addTask}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openQuickAdd('event')}
            className="h-9 min-h-[36px] px-3.5 border-zinc-200/80 bg-white text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 dark:border-white/[0.08] dark:border-t-white/10 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-800/80 dark:hover:border-white/15 shadow-[0_1px_2px_rgba(0,0,0,0.03)] active:scale-[0.97] transition-all duration-150"
          >
            <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>{t.dashboard.addEvent}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openQuickAdd('reminder')}
            className="h-9 min-h-[36px] px-3.5 border-zinc-200/80 bg-white text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 dark:border-white/[0.08] dark:border-t-white/10 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-800/80 dark:hover:border-white/15 shadow-[0_1px_2px_rgba(0,0,0,0.03)] active:scale-[0.97] transition-all duration-150"
          >
            <Bell className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
            <span>{t.dashboard.addReminder}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openQuickAdd('transaction')}
            className="h-9 min-h-[36px] px-3.5 border-zinc-200/80 bg-white text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 dark:border-white/[0.08] dark:border-t-white/10 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-800/80 dark:hover:border-white/15 shadow-[0_1px_2px_rgba(0,0,0,0.03)] active:scale-[0.97] transition-all duration-150"
          >
            <Wallet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.dashboard.logExpense}</span>
          </Button>
        </div>
      </section>

      {/* Individual 4-Column Metric Cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {/* Tasks KPI */}
        <button
          type="button"
          onClick={() => setActiveModule('tasks')}
          className={cn(
            DASHBOARD_CARD_SURFACE,
            'p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)] dark:hover:border-white/15 dark:hover:bg-zinc-900/80 active:scale-[0.99] cursor-pointer group'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.dashboard.taskCompletion}
            </span>
            <MiniRing
              percent={taskCompletionPct}
              colorClass="stroke-blue-600 dark:stroke-blue-400"
              icon={
                <Check
                  className={cn(
                    'h-3.5 w-3.5',
                    taskCompletionPct > 0
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-zinc-400 dark:text-zinc-500'
                  )}
                />
              }
            />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display font-mono-num text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums text-zinc-950 dark:text-zinc-50">
              {taskCompletionPct}%
            </span>
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums flex items-center justify-between">
            <span>
              {completedTasksCount} / {totalTasksCount} {t.dashboard.ofDone}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-zinc-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
          </p>
        </button>

        {/* Study Hours KPI */}
        <button
          type="button"
          onClick={() => setActiveModule('study')}
          className={cn(
            DASHBOARD_CARD_SURFACE,
            'p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)] dark:hover:border-white/15 dark:hover:bg-zinc-900/80 active:scale-[0.99] cursor-pointer group'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.dashboard.studyHoursMonth}
            </span>
            <span className="h-9 w-9 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-center text-zinc-500 dark:text-zinc-400 shrink-0">
              <GraduationCap className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display font-mono-num text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums text-zinc-950 dark:text-zinc-50">
              {monthlyStudyHours}h
            </span>
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums flex items-center justify-between gap-2">
            <span className="truncate">
              {monthlyStudySessionsCount} {t.dashboard.sessionsCount}
              <span className="text-zinc-400 dark:text-zinc-500"> · {t.dashboard.studyGoalSuffix}</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-zinc-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0" />
          </p>
        </button>

        {/* Habits KPI */}
        <button
          type="button"
          onClick={() => setActiveModule('habits')}
          className={cn(
            DASHBOARD_CARD_SURFACE,
            'p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)] dark:hover:border-white/15 dark:hover:bg-zinc-900/80 active:scale-[0.99] cursor-pointer group'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.dashboard.habitsToday}
            </span>
            <MiniRing
              percent={habitCompletionPct}
              colorClass="stroke-emerald-600 dark:stroke-emerald-400"
              icon={
                <Flame
                  className={cn(
                    'h-3.5 w-3.5',
                    habitCompletionPct > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-zinc-400 dark:text-zinc-500'
                  )}
                />
              }
            />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display font-mono-num text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums text-zinc-950 dark:text-zinc-50">
              {habitCompletionPct}%
            </span>
          </div>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums flex items-center justify-between">
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {completedHabitsToday} / {activeHabitCount} {t.dashboard.activeCount}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-zinc-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
          </p>
        </button>

        {/* Finance KPI */}
        <button
          type="button"
          onClick={() => setActiveModule('finance')}
          className={cn(
            DASHBOARD_CARD_SURFACE,
            'p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)] dark:hover:border-white/15 dark:hover:bg-zinc-900/80 active:scale-[0.99] cursor-pointer group'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {t.dashboard.monthlyCashflow}
            </span>
            <span className="h-9 w-9 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-center text-zinc-500 dark:text-zinc-400 shrink-0">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-1.5 min-w-0">
            <span
              className={cn(
                'block font-display font-mono-num text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums truncate',
                monthlyNet >= 0
                  ? 'text-zinc-950 dark:text-zinc-50'
                  : 'text-rose-600 dark:text-rose-400'
              )}
            >
              {formatCurrency(monthlyNet, settings.currency)}
            </span>
          </div>
          <p className="mt-1.5 text-xs tabular-nums flex flex-wrap items-center gap-x-1.5 gap-y-0.5 min-w-0">
            <span className="text-emerald-600 dark:text-emerald-400/90 font-medium truncate">
              {t.dashboard.inLabel} {formatCurrency(monthlyIncome, settings.currency)}
            </span>
            <span className="text-zinc-300 dark:text-zinc-600" aria-hidden="true">
              ·
            </span>
            <span className="text-rose-600/80 dark:text-rose-400/80 font-medium truncate">
              {t.dashboard.outLabel} {formatCurrency(monthlyExpenses, settings.currency)}
            </span>
          </p>
        </button>
      </section>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Today's Schedule & Today's Tasks */}
        <div className="lg:col-span-7 space-y-5">
          {/* Today's Schedule */}
          <Card className={DASHBOARD_CARD_SURFACE}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <CardTitle>{t.dashboard.todaysSchedule}</CardTitle>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('calendar')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>{t.dashboard.openCalendar}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent className="space-y-3">
              {todaysHolidays.length > 0 ? (
                <div className="rounded-xl bg-rose-500/[0.07] dark:bg-rose-500/[0.11] px-3.5 py-2.5 space-y-1.5">
                  <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    <span>{t.dashboard.holidaysTodayLabel}</span>
                  </p>
                  <div className="space-y-1">
                    {todaysHolidays.map((holiday) => (
                      <div
                        key={holiday.id}
                        className="flex items-center justify-between gap-3 text-xs text-slate-800 dark:text-slate-100"
                      >
                        <span className="font-medium truncate">
                          {getHolidayLocalizedName(holiday, settings.language)}
                        </span>
                        <span className="font-mono-num text-[11px] font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                          {holiday.country === 'ja'
                            ? t.calendar.countryShortJa
                            : holiday.country === 'my'
                              ? t.calendar.countryShortMy
                              : t.calendar.countryShortEn}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {todaysReminders.length > 0 ? (
                <div className="rounded-xl bg-blue-500/[0.06] dark:bg-blue-500/[0.09] px-3.5 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                      <Bell className="h-3.5 w-3.5" />
                      <span>{t.dashboard.todaysRemindersLabel}</span>
                    </p>
                    <button
                      type="button"
                      onClick={openRemindersModal}
                      className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
                    >
                      {t.dashboard.manageReminders}
                    </button>
                  </div>
                  <div className="space-y-1">
                    {todaysReminders.map((rem) => (
                      <div
                        key={rem.id}
                        className="flex items-baseline justify-between gap-3 text-xs text-slate-800 dark:text-slate-100"
                      >
                        <span className="truncate">
                          <span className="font-semibold">{rem.title}</span>
                          <span className="text-slate-500 dark:text-slate-400"> · {rem.message}</span>
                        </span>
                        <span className="font-mono-num text-[11px] font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                          {rem.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {eventsLoading ? (
                <div className="space-y-2.5 py-2">
                  <div className="h-11 rounded-xl bg-slate-100 dark:bg-white/[0.04] animate-pulse" />
                  <div className="h-11 rounded-xl bg-slate-100 dark:bg-white/[0.04] animate-pulse" />
                </div>
              ) : todaysEvents.length === 0 ? (
                <div className="py-7 px-4 text-center">
                  <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-center mx-auto mb-3 text-zinc-400 dark:text-zinc-500">
                    <Calendar className="h-4.5 w-4.5" />
                  </div>
                  <p className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                    {t.dashboard.noEventsToday}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className={DASHBOARD_EMPTY_ACTION_CLASS}
                    onClick={() => openQuickAdd('event')}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.dashboard.scheduleEvent}</span>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {todaysEvents.map((ev) => (
                    <li
                      key={ev.id}
                      className="py-3 first:pt-1 last:pb-1 flex items-center gap-4"
                    >
                      <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400 w-24 shrink-0 whitespace-nowrap">
                        {ev.isAllDay
                          ? t.dashboard.allDay
                          : `${ev.startTime ?? '--:--'}${ev.endTime ? `–${ev.endTime}` : ''}`}
                      </span>
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: ev.color }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {ev.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {cat(ev.category)}
                          {ev.recurrence !== 'none'
                            ? ` · ${t.dashboard.repeatsPrefix} ${t.recurrence[ev.recurrence]}`
                            : ''}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Today's Tasks */}
          <Card className={DASHBOARD_CARD_SURFACE}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
                <CardTitle>{t.dashboard.todaysTasks}</CardTitle>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('tasks')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>{t.dashboard.manageTasks}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent>
              {tasksLoading ? (
                <div className="space-y-2.5 py-2">
                  <div className="h-11 rounded-xl bg-slate-100 dark:bg-white/[0.04] animate-pulse" />
                  <div className="h-11 rounded-xl bg-slate-100 dark:bg-white/[0.04] animate-pulse" />
                </div>
              ) : todaysTasks.length === 0 ? (
                <div className="py-7 px-4 text-center">
                  <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-center mx-auto mb-3 text-zinc-400 dark:text-zinc-500">
                    <CheckCircle2 className="h-4.5 w-4.5" />
                  </div>
                  <p className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                    {t.dashboard.noTasksToday}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className={DASHBOARD_EMPTY_ACTION_CLASS}
                    onClick={() => openQuickAdd('task')}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.dashboard.addTask}</span>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {todaysTasks.map((task) => {
                    const isDone = task.status === 'completed';
                    return (
                      <li
                        key={task.id}
                        className={cn(
                          'py-2 first:pt-0.5 last:pb-0.5',
                          task.pinned &&
                            !isDone &&
                            'border-l-2 border-l-amber-500 bg-amber-500/[0.05] dark:bg-amber-400/[0.06] rounded-xl px-2 -mx-1 my-0.5 first:pt-2 last:pb-2'
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => toggleTaskCompletion(task.id)}
                          aria-label={task.title}
                          className="min-h-[44px] w-full flex items-center gap-3 text-left min-w-0 cursor-pointer group"
                        >
                          <span
                            className={cn(
                              'h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors',
                              isDone
                                ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                                : 'border-slate-300 group-hover:border-blue-500 dark:border-slate-600'
                            )}
                          >
                            {isDone ? <Check className="h-3.5 w-3.5" /> : null}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                'text-sm font-medium truncate transition-colors',
                                isDone
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-slate-100'
                              )}
                            >
                              {task.pinned ? (
                                <Pin
                                  className="inline-block h-3 w-3 mr-1 -mt-0.5 text-amber-500 dark:text-amber-400 fill-current shrink-0"
                                  aria-hidden="true"
                                />
                              ) : null}
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {cat(task.category)} · {t.priorities[task.priority]}{' '}
                              {t.dashboard.prioritySuffix}
                              {task.dueTime ? ` · ${task.dueTime}` : ''}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Upcoming Events, Deadlines, Monthly Finance Summary */}
        <div className="lg:col-span-5 space-y-5">
          {/* Upcoming Events */}
          <Card className={DASHBOARD_CARD_SURFACE}>
            <CardHeader>
              <CardTitle>{t.dashboard.upcomingEvents7d}</CardTitle>
              <button
                type="button"
                onClick={() => setActiveModule('calendar')}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
              >
                {t.dashboard.viewAll}
              </button>
            </CardHeader>
            <CardContent>
              {upcomingEvents.length === 0 ? (
                <div className="py-6 px-3 text-center">
                  <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-center mx-auto mb-3 text-zinc-400 dark:text-zinc-500">
                    <Calendar className="h-4.5 w-4.5" />
                  </div>
                  <p className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                    {t.dashboard.noUpcomingEvents}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className={DASHBOARD_EMPTY_ACTION_CLASS}
                    onClick={() => openQuickAdd('event')}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.dashboard.scheduleEvent}</span>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {upcomingEvents.map(({ event: ev, occurrenceDate }) => (
                    <li
                      key={`${ev.id}-${occurrenceDate}`}
                      className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: ev.color }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {ev.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {cat(ev.category)}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                        {formatShortDate(occurrenceDate, settings.dateFormat, settings.language)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          <Card className={DASHBOARD_CARD_SURFACE}>
            <CardHeader>
              <CardTitle>{t.dashboard.upcomingDeadlines}</CardTitle>
              <button
                type="button"
                onClick={() => setActiveModule('tasks')}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
              >
                {t.dashboard.tasksAndExams}
              </button>
            </CardHeader>
            <CardContent>
              {deadlineItems.length === 0 ? (
                <div className="py-6 px-3 text-center">
                  <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-center mx-auto mb-3 text-zinc-400 dark:text-zinc-500">
                    <Clock className="h-4.5 w-4.5" />
                  </div>
                  <p className="text-[13px] font-medium text-zinc-600 dark:text-zinc-400">
                    {t.dashboard.noDeadlines}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className={DASHBOARD_EMPTY_ACTION_CLASS}
                    onClick={() => openQuickAdd('task')}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.dashboard.addTask}</span>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {deadlineItems.map((item) => (
                    <li
                      key={item.id}
                      className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveModule(item.module)}
                        className="min-w-0 text-left flex-1 cursor-pointer hover:opacity-80"
                      >
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-amber-600 dark:text-amber-400">{item.kind}</p>
                      </button>
                      <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                        {formatShortDate(item.date, settings.dateFormat, settings.language)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Monthly Finance Overview */}
          <Card className={DASHBOARD_CARD_SURFACE}>
            <CardHeader>
              <CardTitle>
                {t.dashboard.monthlyFinance} ({currentMonth})
              </CardTitle>
              <button
                type="button"
                onClick={() => setActiveModule('finance')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 cursor-pointer"
              >
                {t.dashboard.openLedger}
              </button>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-200/70 dark:border-white/[0.06]">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {t.dashboard.incomeLabel}
                  </p>
                  <p className="mt-1 font-mono-num text-sm sm:text-base font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                    {formatCurrency(monthlyIncome, settings.currency)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {t.dashboard.expensesLabel}
                  </p>
                  <p className="mt-1 font-mono-num text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {formatCurrency(monthlyExpenses, settings.currency)}
                  </p>
                </div>
              </div>

              {monthlyTransactions.length === 0 ? (
                <div className="py-2 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.dashboard.noTxThisMonth}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs rounded-xl border-zinc-200/80 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.07] active:scale-[0.97] transition-all duration-150 shrink-0"
                    onClick={() => openQuickAdd('transaction')}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.dashboard.logBtn}</span>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {monthlyTransactions
                    .slice()
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .slice(0, 3)
                    .map((tx) => (
                      <li
                        key={tx.id}
                        className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                            {tx.description}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {cat(tx.category)} ·{' '}
                            {formatShortDate(tx.date, settings.dateFormat, settings.language)}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'font-mono-num text-xs font-semibold whitespace-nowrap shrink-0',
                            tx.type === 'income'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-800 dark:text-slate-200'
                          )}
                        >
                          {tx.type === 'income' ? '+' : '-'}
                          {formatCurrency(tx.amount, settings.currency)}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
