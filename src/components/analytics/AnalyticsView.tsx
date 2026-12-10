import * as React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Progress } from '@/src/components/ui/Progress';
import { db } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { calculateHabitWindowProgress } from '@/src/lib/habitUtils';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import {
  cn,
  formatCompactNumber,
  formatCurrency,
  getAddDaysDateString,
  getCurrentMonthPrefix,
  getTodayDateString,
} from '@/src/lib/utils';
import type {
  AppSettings,
  Goal,
  Habit,
  HabitLog,
  Project,
  StudySession,
  Subject,
  TaskItem,
  Transaction,
} from '@/src/types/models';

interface AnalyticsViewProps {
  settings: AppSettings;
}

type RangeMode = '7d' | '30d';

const PIE_COLORS = ['#6366f1', '#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#64748b'];

function getLastNMonths(baseMonth: string, count: number): string[] {
  const [y, m] = baseMonth.split('-').map(Number);
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(y, m - 1 - i, 1));
    result.push(dt.toISOString().slice(0, 7));
  }
  return result;
}

export function AnalyticsView({ settings }: AnalyticsViewProps) {
  const t = getTranslations(settings.language);
  const today = getTodayDateString(settings.timezone);
  const currentMonth = getCurrentMonthPrefix(settings.timezone);
  const [rangeMode, setRangeMode] = React.useState<RangeMode>('7d');

  const { data: tasks = [] } = useLiveQuery<TaskItem[]>(() => db.tasks.toArray(), []);
  const { data: subjects = [] } = useLiveQuery<Subject[]>(() => db.subjects.toArray(), []);
  const { data: studySessions = [] } = useLiveQuery<StudySession[]>(
    () => db.studySessions.toArray(),
    []
  );
  const { data: habits = [] } = useLiveQuery<Habit[]>(
    () => db.habits.filter((h) => !h.archived).toArray(),
    []
  );
  const { data: habitLogs = [] } = useLiveQuery<HabitLog[]>(() => db.habitLogs.toArray(), []);
  const { data: transactions = [] } = useLiveQuery<Transaction[]>(
    () => db.transactions.toArray(),
    []
  );
  const { data: goals = [] } = useLiveQuery<Goal[]>(() => db.goals.toArray(), []);
  const { data: projects = [] } = useLiveQuery<Project[]>(() => db.projects.toArray(), []);

  const daysCount = rangeMode === '7d' ? 7 : 30;
  const startDate = getAddDaysDateString(today, -(daysCount - 1));

  // KPI 1: Study Hours in range
  const rangeStudyMinutes = studySessions
    .filter((s) => s.date >= startDate && s.date <= today)
    .reduce((sum, s) => sum + s.durationMinutes, 0);
  const rangeStudyHours = (rangeStudyMinutes / 60).toFixed(1);

  // KPI 2: Task Completion Rate
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const taskRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  // KPI 3: Habit Consistency in range (frequency-aware)
  const habitWindowTotals = habits.reduce(
    (acc, h) => {
      const p = calculateHabitWindowProgress(habitLogs, h, today, daysCount);
      return { done: acc.done + p.completed, expected: acc.expected + p.expected };
    },
    { done: 0, expected: 0 }
  );
  const habitRate =
    habitWindowTotals.expected > 0
      ? Math.round((habitWindowTotals.done / habitWindowTotals.expected) * 100)
      : 0;

  // KPI 4: Goals & Projects Average Progress
  const combinedProgressItems = [...goals, ...projects];
  const avgGoalProgress =
    combinedProgressItems.length > 0
      ? Math.round(
          combinedProgressItems.reduce((sum, item) => sum + item.progress, 0) /
            combinedProgressItems.length
        )
      : 0;

  // Chart 1: Daily Productivity (Study Minutes + Active Habits Completed)
  const dailyTrendData = React.useMemo(() => {
    const activeHabitIds = new Set(habits.map((h) => h.id));
    const dates = Array.from({ length: daysCount }, (_, i) =>
      getAddDaysDateString(startDate, i)
    );
    return dates.map((d) => {
      const studyMins = studySessions
        .filter((s) => s.date === d)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      const habitsDone = habitLogs.filter(
        (l) => l.date === d && l.completed && activeHabitIds.has(l.habitId)
      ).length;
      return {
        date: d.slice(5), // MM-DD
        studyHours: Number((studyMins / 60).toFixed(2)),
        habitsDone,
      };
    });
  }, [daysCount, startDate, studySessions, habitLogs, habits]);

  // Chart 2: Study Hours by Subject
  const studyBySubjectData = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const s of studySessions) {
      if (s.date >= startDate && s.date <= today) {
        map.set(s.subjectId, (map.get(s.subjectId) ?? 0) + s.durationMinutes);
      }
    }
    return subjects
      .map((sub) => ({
        name: sub.name,
        hours: Number(((map.get(sub.id) ?? 0) / 60).toFixed(2)),
        color: sub.color,
      }))
      .filter((item) => item.hours > 0);
  }, [subjects, studySessions, startDate, today]);

  // Chart 3: 6-Month Income vs Expense
  const monthlyCashflowData = React.useMemo(() => {
    const months = getLastNMonths(currentMonth, 6);
    return months.map((m) => {
      const mTx = transactions.filter((t) => t.date.startsWith(m));
      const income = mTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expense = mTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      return {
        month: m.slice(2), // YY-MM
        income,
        expense,
      };
    });
  }, [transactions, currentMonth]);

  // Chart 4: Expense Breakdown for Current Month
  const expenseCategoryData = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type === 'expense' && t.date.startsWith(currentMonth)) {
        map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
      }
    }
    return Array.from(map.entries())
      .map(([name, value]) => ({
        name: translateCategory(settings.language, name),
        value,
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, currentMonth, settings.language]);

  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const chartHoverCursor = {
    fill: isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
  };

  const tooltipStyle = {
    backgroundColor: '#111318',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    color: '#f1f5f9',
    fontSize: '12px',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.analytics.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.analytics.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 dark:bg-[#111318] border border-slate-200/80 dark:border-white/[0.08] w-fit">
          {(
            [
              { id: '7d', label: t.analytics.weekly7d },
              { id: '30d', label: t.analytics.monthly30d },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setRangeMode(opt.id)}
              className={cn(
                'min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                rangeMode === opt.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-[#191d26] dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.analytics.studyHours} ({rangeMode})
            </p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {rangeStudyHours}h
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.analytics.taskCompletion}</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {taskRate}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.analytics.habitRate} ({rangeMode})
            </p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {habitRate}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.analytics.goalsProjectsAvg}</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {avgGoalProgress}%
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Row 1: Daily Productivity + Study by Subject */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>{t.analytics.dailyStudyHabits} ({rangeMode})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="studyHours"
                    name={t.analytics.studyHoursSeries}
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="habitsDone"
                    name={t.analytics.habitsCheckedSeries}
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>{t.analytics.studyBySubject} ({rangeMode})</CardTitle>
          </CardHeader>
          <CardContent>
            {studyBySubjectData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                {t.analytics.emptyStudy}
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={studyBySubjectData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={tooltipStyle} cursor={chartHoverCursor} />
                    <Bar dataKey="hours" name={t.analytics.hoursSeries} radius={[6, 6, 0, 0]} barSize={28}>
                      {studyBySubjectData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 2: 6-Month Cashflow + Category Expense + Goal Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>{t.analytics.incomeVsExpenses}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyCashflowData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis
                    width={56}
                    domain={[0, 'auto']}
                    padding={{ top: 18, bottom: 0 }}
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    tickFormatter={(val) => formatCompactNumber(Number(val))}
                  />
                  <Tooltip
                    cursor={chartHoverCursor}
                    contentStyle={tooltipStyle}
                    formatter={(val) => formatCurrency(Number(val ?? 0), settings.currency)}
                  />
                  <Bar dataKey="income" name={t.analytics.incomeSeries} fill="#10b981" radius={[6, 6, 0, 0]} barSize={22} />
                  <Bar dataKey="expense" name={t.analytics.expensesSeries} fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>{t.analytics.spendingShare} ({currentMonth})</CardTitle>
          </CardHeader>
          <CardContent>
            {expenseCategoryData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                {t.analytics.emptyExpenses}
              </div>
            ) : (
              <div className="h-64 w-full flex flex-col">
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseCategoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={42}
                        outerRadius={70}
                        paddingAngle={2}
                      >
                        {expenseCategoryData.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(val) => formatCurrency(Number(val ?? 0), settings.currency)}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                  {expenseCategoryData.slice(0, 4).map((c, idx) => (
                    <span key={c.name} className="inline-flex items-center gap-1">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>{t.analytics.goalProgress}</CardTitle>
          </CardHeader>
          <CardContent>
            {goals.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                {t.analytics.emptyGoals}
              </div>
            ) : (
              <ul className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {goals.map((g) => (
                  <li key={g.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs min-w-0">
                      <span className="min-w-0 font-medium text-slate-800 dark:text-slate-200 truncate">
                        {g.title}
                      </span>
                      <span className="font-mono-num text-slate-500 dark:text-slate-400 shrink-0">
                        {g.progress}%
                      </span>
                    </div>
                    <Progress value={g.progress} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
