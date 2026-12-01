import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Flame, Pencil, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select } from '@/src/components/ui/FormControls';
import { createHabit, db, deleteHabit, toggleHabitLog, updateHabit } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { calculateHabitStreaks, calculateHabitWindowProgress } from '@/src/lib/habitUtils';
import { cn, formatShortDate, getAddDaysDateString, getTodayDateString } from '@/src/lib/utils';
import { habitInputSchema, type HabitInput } from '@/src/lib/validation';
import type { AppSettings, Habit, HabitLog } from '@/src/types/models';

interface HabitsViewProps {
  settings: AppSettings;
}

const HABIT_COLORS = ['#10b981', '#6366f1', '#3b82f6', '#f59e0b', '#ec4899'];

export function HabitsView({ settings }: HabitsViewProps) {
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
            Habit Tracker
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daily check-ins, streak tracking, and weekly/monthly consistency
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus className="h-3.5 w-3.5" />
          <span>New Habit</span>
        </Button>
      </div>

      {/* 3-Card Consistency Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Today</p>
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
            <p className="text-xs text-slate-500 dark:text-slate-400">7-Day Consistency</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {weeklyRate}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">30-Day Consistency</p>
            <p className="mt-2 font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {monthlyRate}%
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Habits Table / List */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Check-In (Last 7 Days)</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2 py-2">
              <div className="h-14 rounded-xl bg-slate-100 dark:bg-[#181c26] animate-pulse" />
            </div>
          ) : habits.length === 0 ? (
            <div className="py-10 text-center">
              <Flame className="h-6 w-6 text-slate-400 mx-auto mb-2" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No habits created yet. Build a daily routine to start tracking streaks.
              </p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={openCreate}>
                <Plus className="h-3.5 w-3.5" />
                <span>Create First Habit</span>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-[#232836] text-left text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Habit</th>
                    {last7Dates.map((d) => (
                      <th key={d} className="py-2.5 px-2 text-center font-medium tabular-nums">
                        <span className={cn(d === today && 'text-indigo-600 dark:text-indigo-400 font-semibold')}>
                          {d === today ? 'Today' : formatShortDate(d, settings.dateFormat)}
                        </span>
                      </th>
                    ))}
                    <th className="py-2.5 pl-4 text-right font-medium">Streak</th>
                    <th className="py-2.5 pl-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                  {habits.map((habit) => {
                    const stats = calculateHabitStreaks(habitLogs, habit.id, today);
                    return (
                      <tr key={habit.id}>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: habit.color }}
                            />
                            <div>
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                {habit.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {habit.category} · {habit.targetFrequency}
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
                          {stats.currentStreak}d{' '}
                          <span className="text-slate-400">(best {stats.bestStreak}d)</span>
                        </td>

                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEdit(habit)}
                            aria-label={`Edit ${habit.name}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-[#1b202b] dark:hover:text-slate-100 cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingHabit(habit)}
                            aria-label={`Delete ${habit.name}`}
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
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Habit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editingHabit ? 'Edit Habit' : 'New Habit'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          {formError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {formError}
            </div>
          ) : null}

          <div>
            <Label htmlFor="habit-name">Habit Name</Label>
            <Input
              id="habit-name"
              placeholder="e.g., Read 20 pages / 30 min Japanese"
              {...form.register('name')}
              autoFocus
            />
            {form.formState.errors.name ? (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.name.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="habit-category">Category</Label>
              <Select id="habit-category" {...form.register('category')}>
                <option value="Health">Health</option>
                <option value="Study">Study</option>
                <option value="Productivity">Productivity</option>
                <option value="Mindfulness">Mindfulness</option>
                <option value="Personal">Personal</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="habit-freq">Frequency</Label>
              <Select id="habit-freq" {...form.register('targetFrequency')}>
                <option value="daily">Daily</option>
                <option value="weekdays">Weekdays</option>
                <option value="weekly">Weekly</option>
              </Select>
            </div>
          </div>

          <div>
            <Label>Color</Label>
            <div className="flex items-center gap-2">
              {HABIT_COLORS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => form.setValue('color', col)}
                  aria-label={`Select color ${col}`}
                  className={cn(
                    'h-7 w-7 rounded-full cursor-pointer transition-transform',
                    form.watch('color') === col &&
                      'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-[#12151c] scale-110'
                  )}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingHabit ? 'Save Changes' : 'Create Habit'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Habit Confirmation */}
      <Dialog
        open={!!deletingHabit}
        onClose={() => setDeletingHabit(null)}
        title="Delete habit?"
        description={
          deletingHabit
            ? `Remove "${deletingHabit.name}" and its completion logs?`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingHabit(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => void handleConfirmDelete()}>
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
