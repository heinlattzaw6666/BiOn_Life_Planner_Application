import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Flame, Pencil, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { CategorySelectField } from '@/src/components/shared/CategorySelectField';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select } from '@/src/components/ui/FormControls';
import { createHabit, db, deleteHabit, toggleHabitLog, updateHabit } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { calculateHabitStreaks, calculateHabitWindowProgress } from '@/src/lib/habitUtils';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import { cn, formatShortDate, getAddDaysDateString, getTodayDateString } from '@/src/lib/utils';
import { habitInputSchema, type HabitInput } from '@/src/lib/validation';
import type { AppSettings, Habit, HabitLog } from '@/src/types/models';

interface HabitsViewProps {
  settings: AppSettings;
}

const HABIT_COLORS = ['#10b981', '#6366f1', '#3b82f6', '#f59e0b', '#ec4899'];

export function HabitsView({ settings }: HabitsViewProps) {
  const t = getTranslations(settings.language);
  const today = getTodayDateString(settings.timezone);
  const last7Dates = React.useMemo(
    () => Array.from({ length: 7 }, (_, i) => getAddDaysDateString(today, i - 6)),
    [today]
  );

  const { data: habits = [], isLoading } = useLiveQuery<Habit[]>(
    () => db.habits.filter((h) => !h.archived).toArray(),
    []
  );
  const { data: habitLogs = [] } = useLiveQuery<HabitLog[]>(() => db.habitLogs.toArray(), []);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingHabit, setEditingHabit] = React.useState<Habit | null>(null);
  const [deletingHabit, setDeletingHabit] = React.useState<Habit | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);

  const form = useForm<HabitInput>({
    resolver: zodResolver(habitInputSchema),
    defaultValues: {
      name: '',
      category: 'Health',
      targetFrequency: 'daily',
      color: HABIT_COLORS[0],
    },
  });

  const openCreate = () => {
    setEditingHabit(null);
    setFormError(null);
    form.reset({
      name: '',
      category: 'Health',
      targetFrequency: 'daily',
      color: HABIT_COLORS[habits.length % HABIT_COLORS.length],
    });
    setDialogOpen(true);
  };

  const openEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setFormError(null);
    form.reset({
      name: habit.name,
      category: habit.category,
      targetFrequency: habit.targetFrequency,
      color: habit.color,
    });
    setDialogOpen(true);
  };

  const handleSave = form.handleSubmit(async (values) => {
    try {
      setFormError(null);
      if (editingHabit) {
        await updateHabit(editingHabit.id, values);
      } else {
        await createHabit(values);
      }
      setDialogOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save habit');
    }
  });

  const handleConfirmDelete = async () => {
    if (!deletingHabit) return;
    await deleteHabit(deletingHabit.id);
    setDeletingHabit(null);
  };

  const completedTodayCount = habits.filter((h) =>
    habitLogs.some((l) => l.habitId === h.id && l.date === today && l.completed)
  ).length;
  const todayRate =
    habits.length > 0 ? Math.round((completedTodayCount / habits.length) * 100) : 0;

  // Rolling 7d and 30d overall completion (respecting daily / weekdays / weekly frequency)
  const weeklyTotals = habits.reduce(
    (acc, h) => {
      const p = calculateHabitWindowProgress(habitLogs, h, today, 7);
      return { done: acc.done + p.completed, expected: acc.expected + p.expected };
    },
    { done: 0, expected: 0 }
  );
  const weeklyRate =
    weeklyTotals.expected > 0 ? Math.round((weeklyTotals.done / weeklyTotals.expected) * 100) : 0;

  const monthlyTotals = habits.reduce(
    (acc, h) => {
      const p = calculateHabitWindowProgress(habitLogs, h, today, 30);
      return { done: acc.done + p.completed, expected: acc.expected + p.expected };
    },
    { done: 0, expected: 0 }
  );
  const monthlyRate =
    monthlyTotals.expected > 0 ? Math.round((monthlyTotals.done / monthlyTotals.expected) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.habits.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.habits.subtitle}
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          <span>{t.habits.newHabit}</span>
        </Button>
      </div>

      {/* 3-Card Consistency Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.habits.today}</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {todayRate}%{' '}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                ({completedTodayCount}/{habits.length})
              </span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.habits.consistency7d}</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {weeklyRate}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.habits.consistency30d}</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {monthlyRate}%
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Habits Table / List */}
      <Card>
        <CardHeader>
          <CardTitle>{t.habits.checkInTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2 py-2">
              <div className="h-14 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
            </div>
          ) : habits.length === 0 ? (
            <div className="py-10 text-center">
              <Flame className="h-6 w-6 text-slate-400 mx-auto mb-2" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.habits.emptyState}
              </p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={openCreate}>
                <Plus className="h-3.5 w-3.5" />
                <span>{t.habits.createFirstHabit}</span>
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile Stacked Cards (< 640px) */}
              <div className="sm:hidden space-y-3">
                {habits.map((habit) => {
                  const stats = calculateHabitStreaks(habitLogs, habit.id, today);
                  return (
                    <div
                      key={habit.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-white/[0.02] space-y-3"
                    >
                      {/* Top row: color dot, full habit title, category/frequency subtitle, streak & actions */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <span
                            className="mt-1.5 h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: habit.color }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 break-words [overflow-wrap:anywhere]">
                              {habit.name}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                              <span>
                                {translateCategory(settings.language, habit.category)} ·{' '}
                                {t.frequencies[habit.targetFrequency]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-num text-slate-600 dark:text-slate-300">
                                {stats.currentStreak}
                                {t.habits.dayUnit}{' '}
                                <span className="text-slate-400">
                                  ({t.habits.bestPrefix} {stats.bestStreak}
                                  {t.habits.dayUnit})
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEdit(habit)}
                            aria-label={`${t.common.edit} ${habit.name}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingHabit(habit)}
                            aria-label={`${t.common.delete} ${habit.name}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Bottom row: 7-day check-in grid */}
                      <div className="grid grid-cols-7 gap-1.5 pt-2.5 border-t border-slate-200/70 dark:border-white/[0.06]">
                        {last7Dates.map((dateStr) => {
                          const done = habitLogs.some(
                            (l) => l.habitId === habit.id && l.date === dateStr && l.completed
                          );
                          const [, mStr, dStr] = dateStr.split('-');
                          const compactDate =
                            settings.dateFormat === 'dd/MM/yyyy' || settings.dateFormat === 'en-GB'
                              ? `${Number(dStr)}/${Number(mStr)}`
                              : `${Number(mStr)}/${Number(dStr)}`;
                          const isToday = dateStr === today;

                          return (
                            <div key={dateStr} className="flex flex-col items-center gap-1 min-w-0">
                              <span
                                className={cn(
                                  'font-mono-num text-[11px] leading-none whitespace-nowrap',
                                  isToday
                                    ? 'text-blue-600 dark:text-blue-400 font-semibold'
                                    : 'text-slate-500 dark:text-slate-400'
                                )}
                              >
                                {compactDate}
                              </span>
                              <button
                                type="button"
                                onClick={() => void toggleHabitLog(habit.id, dateStr)}
                                aria-label={`Toggle ${habit.name} on ${dateStr}`}
                                className={cn(
                                  'w-full max-w-[36px] h-8 rounded-lg border inline-flex items-center justify-center transition-all duration-150 active:scale-[0.97] cursor-pointer',
                                  done
                                    ? 'border-transparent text-white'
                                    : 'border-slate-300 bg-white text-transparent hover:border-slate-400 dark:border-slate-600 dark:bg-[#111318] dark:hover:border-slate-500'
                                )}
                                style={done ? { backgroundColor: habit.color } : undefined}
                              >
                                <Check className="h-4 w-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop 7-Day Table (>= 640px) */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-left text-xs text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-4 font-medium">{t.habits.colHabit}</th>
                      {last7Dates.map((d) => (
                        <th key={d} className="py-2.5 px-2 text-center font-medium tabular-nums">
                          <span className={cn(d === today && 'text-blue-600 dark:text-blue-400 font-semibold')}>
                            {d === today ? t.common.today : formatShortDate(d, settings.dateFormat, settings.language)}
                          </span>
                        </th>
                      ))}
                      <th className="py-2.5 pl-4 text-right font-medium">{t.habits.colStreak}</th>
                      <th className="py-2.5 pl-3 text-right font-medium">{t.habits.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
                    {habits.map((habit) => {
                      const stats = calculateHabitStreaks(habitLogs, habit.id, today);
                      return (
                        <tr key={habit.id}>
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-2.5 min-w-0 max-w-[240px]">
                              <span
                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: habit.color }}
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 break-words">
                                  {habit.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {translateCategory(settings.language, habit.category)} ·{' '}
                                  {t.frequencies[habit.targetFrequency]}
                                </p>
                              </div>
                            </div>
                          </td>

                          {last7Dates.map((dateStr) => {
                            const done = habitLogs.some(
                              (l) => l.habitId === habit.id && l.date === dateStr && l.completed
                            );
                            return (
                              <td key={dateStr} className="py-3 px-2 text-center">
                                <button
                                  type="button"
                                  onClick={() => void toggleHabitLog(habit.id, dateStr)}
                                  aria-label={`Toggle ${habit.name} on ${dateStr}`}
                                  className={cn(
                                    'mx-auto h-8 w-8 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer',
                                    done
                                      ? 'border-transparent text-white'
                                      : 'border-slate-300 text-transparent hover:border-slate-400 dark:border-slate-600 dark:hover:border-slate-500'
                                  )}
                                  style={done ? { backgroundColor: habit.color } : undefined}
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                              </td>
                            );
                          })}

                          <td className="py-3 pl-4 text-right font-mono-num text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {stats.currentStreak}{t.habits.dayUnit}{' '}
                            <span className="text-slate-400">({t.habits.bestPrefix} {stats.bestStreak}{t.habits.dayUnit})</span>
                          </td>

                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEdit(habit)}
                              aria-label={`${t.common.edit} ${habit.name}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingHabit(habit)}
                              aria-label={`${t.common.delete} ${habit.name}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Habit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingHabit ? t.habits.editHabit : t.habits.newHabit}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          {formError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {formError}
            </div>
          ) : null}

          <div>
            <Label htmlFor="habit-name">{t.habits.habitName}</Label>
            <Input
              id="habit-name"
              placeholder={t.habits.habitPlaceholder}
              {...form.register('name')}
              autoFocus
            />
            {form.formState.errors.name ? (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.name.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CategorySelectField
              id="habit-category"
              label={t.habits.category}
              scope="habit"
              value={form.watch('category')}
              onChange={(nextCat) =>
                form.setValue('category', nextCat, { shouldDirty: true, shouldValidate: true })
              }
              language={settings.language}
              extraValues={editingHabit ? [editingHabit.category] : []}
            />
            <div>
              <Label htmlFor="habit-freq">{t.habits.frequency}</Label>
              <Select id="habit-freq" {...form.register('targetFrequency')}>
                <option value="daily">{t.frequencies.daily}</option>
                <option value="weekdays">{t.frequencies.weekdays}</option>
                <option value="weekly">{t.frequencies.weekly}</option>
              </Select>
            </div>
          </div>

          <div>
            <Label>{t.habits.color}</Label>
            <div className="flex items-center gap-2">
              {HABIT_COLORS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => form.setValue('color', col)}
                  aria-label={`${t.habits.color} ${col}`}
                  className={cn(
                    'h-7 w-7 rounded-full cursor-pointer transition-transform',
                    form.watch('color') === col &&
                      'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-[#111318] scale-110'
                  )}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit">
              {editingHabit ? t.common.saveChanges : t.habits.createHabit}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Habit Confirmation */}
      <Dialog
        open={!!deletingHabit}
        onClose={() => setDeletingHabit(null)}
        title={t.habits.deleteTitle}
        description={deletingHabit ? deletingHabit.name : undefined}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingHabit(null)}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" onClick={() => void handleConfirmDelete()}>
            {t.common.delete}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
