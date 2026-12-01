import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Flame,
  GraduationCap,
  Plus,
  Wallet,
} from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Progress } from '@/src/components/ui/Progress';
import { db, toggleTaskCompletion } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { expandEventsForRange } from '@/src/lib/calendarUtils';
import {
  cn,
  formatCurrency,
  formatDisplayDate,
  formatShortDate,
  getAddDaysDateString,
  getCurrentMonthPrefix,
  getTimeBasedGreeting,
  getTodayDateString,
} from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type {
  AppSettings,
  CalendarEvent,
  Habit,
  HabitLog,
  StudySession,
  TaskItem,
  Transaction,
} from '@/src/types/models';

interface DashboardViewProps {
  settings: AppSettings;
}

export function DashboardView({ settings }: DashboardViewProps) {
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);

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

  const greeting = getTimeBasedGreeting(settings.timezone, settings.language);
  const formattedDate = formatDisplayDate(today, settings.dateFormat, settings.timezone);

  // Expand single-day, multi-day, and recurring events across today..nextWeek
  const expandedWeekEvents = expandEventsForRange(events, today, nextWeek);

  // Today's schedule
  const todaysEvents = (expandedWeekEvents.get(today) ?? []).map((item) => item.event);

  // Upcoming events (after today, within next 7 days)
  const upcomingEvents = Array.from({ length: 7 }, (_, i) => getAddDaysDateString(today, i + 1))
    .flatMap((dateStr) =>
      (expandedWeekEvents.get(dateStr) ?? []).map((item) => ({
        event: item.event,
        occurrenceDate: dateStr,
      }))
    )
    .slice(0, 5);

  // Today's tasks (assigned to today or due today, or completed today)
  const todaysTasks = tasks
    .filter(
      (t) =>
        t.status === 'today' ||
        t.dueDate === today ||
        (t.status === 'completed' && t.completedAt?.slice(0, 10) === today)
    )
    .sort((a, b) => {
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (a.status !== 'completed' && b.status === 'completed') return -1;
      const priorityRank = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityRank[a.priority] - priorityRank[b.priority];
    });

  const totalTasksCount = tasks.length;
  const completedTasksCount = tasks.filter((t) => t.status === 'completed').length;
  const taskCompletionPct =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  // Study hours (current month)
  const monthlyStudyMinutes = studySessions
    .filter((s) => s.date.startsWith(currentMonth))
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const monthlyStudyHours = (monthlyStudyMinutes / 60).toFixed(1);

  // Habit completion (today)
  const activeHabitCount = habits.length;
  const completedHabitsToday = habitLogs.filter((l) => l.completed).length;
  const habitCompletionPct =
    activeHabitCount > 0 ? Math.round((completedHabitsToday / activeHabitCount) * 100) : 0;

  // Monthly Income & Expenses
  const monthlyTransactions = transactions.filter((t) => t.date.startsWith(currentMonth));
  const monthlyIncome = monthlyTransactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
  const monthlyExpenses = monthlyTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);
  const monthlyNet = monthlyIncome - monthlyExpenses;

  // Upcoming Deadlines (Important Deadline events >= today, including next occurrence of recurring deadlines, OR incomplete tasks with dueDate >= today)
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
        kind: 'Deadline' as const,
        module: 'calendar' as const,
      })),
    ...Array.from(nextRecurringDeadlineMap.values()).map((item) => ({
      id: item.id,
      title: item.title,
      date: item.date,
      kind: 'Deadline' as const,
      module: 'calendar' as const,
    })),
    ...tasks
      .filter((t) => t.status !== 'completed' && t.dueDate && t.dueDate >= today)
      .map((t) => ({
        id: `task-${t.id}`,
        title: t.title,
        date: t.dueDate as string,
        kind: `Task · ${t.priority}` as const,
        module: 'tasks' as const,
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            {formattedDate}
          </p>
          <h2 className="mt-1 font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {greeting}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => openQuickAdd('event')}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Event</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => openQuickAdd('task')}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Task</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => openQuickAdd('transaction')}>
            <Plus className="h-3.5 w-3.5" />
            <span>Log Expense</span>
          </Button>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tasks KPI */}
        <Card
          onClick={() => setActiveModule('tasks')}
          className="cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Task Completion
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
                {taskCompletionPct}%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {completedTasksCount} of {totalTasksCount} done
              </span>
            </div>
            <Progress value={taskCompletionPct} className="mt-3" label="Task completion rate" />
          </CardContent>
        </Card>

        {/* Study Hours KPI */}
        <Card
          onClick={() => setActiveModule('study')}
          className="cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Study Hours (Month)
              </span>
              <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
                {monthlyStudyHours}h
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {studySessions.filter((s) => s.date.startsWith(currentMonth)).length} sessions
              </span>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 truncate">
              Track JLPT, coding & coursework
            </p>
          </CardContent>
        </Card>

        {/* Habits KPI */}
        <Card
          onClick={() => setActiveModule('habits')}
          className="cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Habits Today
              </span>
              <Flame className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
                {habitCompletionPct}%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {completedHabitsToday} / {activeHabitCount} active
              </span>
            </div>
            <Progress
              value={habitCompletionPct}
              className="mt-3"
              barClassName="bg-emerald-600 dark:bg-emerald-500"
              label="Habit completion today"
            />
          </CardContent>
        </Card>

        {/* Finance KPI */}
        <Card
          onClick={() => setActiveModule('finance')}
          className="cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Monthly Cashflow
              </span>
              <Wallet className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2 min-w-0">
              <span
                className={cn(
                  'font-mono-num text-xl sm:text-2xl font-semibold truncate',
                  monthlyNet >= 0
                    ? 'text-slate-900 dark:text-slate-100'
                    : 'text-red-600 dark:text-red-400'
                )}
              >
                {formatCurrency(monthlyNet, settings.currency)}
              </span>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
              In {formatCurrency(monthlyIncome, settings.currency)} · Out{' '}
              {formatCurrency(monthlyExpenses, settings.currency)}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Today's Schedule & Today's Tasks */}
        <div className="lg:col-span-7 space-y-5">
          {/* Today's Schedule */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <CardTitle>Today&apos;s Schedule</CardTitle>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('calendar')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Open Calendar</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent>
              {eventsLoading ? (
                <div className="space-y-2.5 py-2">
                  <div className="h-10 rounded-lg bg-slate-100 dark:bg-[#181c26] animate-pulse" />
                  <div className="h-10 rounded-lg bg-slate-100 dark:bg-[#181c26] animate-pulse" />
                </div>
              ) : todaysEvents.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No events scheduled for today.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-3"
                    onClick={() => openQuickAdd('event')}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Schedule Event</span>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                  {todaysEvents.map((ev) => (
                    <li
                      key={ev.id}
                      className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: ev.color }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {ev.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {ev.category}
                            {ev.recurrence !== 'none' ? ` · Repeats ${ev.recurrence}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                        {ev.isAllDay
                          ? 'All day'
                          : `${ev.startTime ?? '--:--'}${ev.endTime ? ` – ${ev.endTime}` : ''}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Today's Tasks */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-400" />
                <CardTitle>Today&apos;s Tasks</CardTitle>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('tasks')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Manage Tasks</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent>
              {tasksLoading ? (
                <div className="space-y-2.5 py-2">
                  <div className="h-10 rounded-lg bg-slate-100 dark:bg-[#181c26] animate-pulse" />
                  <div className="h-10 rounded-lg bg-slate-100 dark:bg-[#181c26] animate-pulse" />
                </div>
              ) : todaysTasks.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Your task list for today is clear.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-3"
                    onClick={() => openQuickAdd('task')}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Task</span>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                  {todaysTasks.map((task) => {
                    const isDone = task.status === 'completed';
                    return (
                      <li
                        key={task.id}
                        className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => toggleTaskCompletion(task.id)}
                          aria-label={
                            isDone
                              ? `Mark "${task.title}" incomplete`
                              : `Mark "${task.title}" complete`
                          }
                          className="min-h-[40px] flex-1 flex items-center gap-3 text-left min-w-0 cursor-pointer group"
                        >
                          <span
                            className={cn(
                              'h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors',
                              isDone
                                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                                : 'border-slate-300 group-hover:border-indigo-500 dark:border-slate-600'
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
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {task.category} · {task.priority} priority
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
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events (7 Days)</CardTitle>
              <button
                type="button"
                onClick={() => setActiveModule('calendar')}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
              >
                View all
              </button>
            </CardHeader>
            <CardContent>
              {upcomingEvents.length === 0 ? (
                <p className="py-3 text-sm text-slate-500 dark:text-slate-400">
                  No upcoming events in the next 7 days.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                  {upcomingEvents.map(({ event: ev, occurrenceDate }) => (
                    <li
                      key={`${ev.id}-${occurrenceDate}`}
                      className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {ev.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{ev.category}</p>
                      </div>
                      <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                        {formatShortDate(occurrenceDate, settings.dateFormat)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <button
                type="button"
                onClick={() => setActiveModule('tasks')}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
              >
                Tasks & Exams
              </button>
            </CardHeader>
            <CardContent>
              {deadlineItems.length === 0 ? (
                <p className="py-3 text-sm text-slate-500 dark:text-slate-400">
                  No upcoming deadlines recorded.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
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
                      <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                        {formatShortDate(item.date, settings.dateFormat)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Monthly Finance Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Finance ({currentMonth})</CardTitle>
              <button
                type="button"
                onClick={() => setActiveModule('finance')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 cursor-pointer"
              >
                Open Ledger
              </button>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-200/70 dark:border-[#232836]">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Income</p>
                  <p className="mt-1 font-mono-num text-base font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(monthlyIncome, settings.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Expenses</p>
                  <p className="mt-1 font-mono-num text-base font-semibold text-slate-900 dark:text-slate-100">
                    {formatCurrency(monthlyExpenses, settings.currency)}
                  </p>
                </div>
              </div>

              {monthlyTransactions.length === 0 ? (
                <div className="py-2 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No transactions logged this month.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openQuickAdd('transaction')}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Log</span>
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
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
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {tx.category} · {formatShortDate(tx.date, settings.dateFormat)}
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
