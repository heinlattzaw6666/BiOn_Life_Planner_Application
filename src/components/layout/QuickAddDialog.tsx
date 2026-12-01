import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { createEvent, createTask, createTransaction } from '@/src/db/database';
import {
  cn,
  EVENT_CATEGORY_COLORS,
  getTodayDateString,
  isZeroDecimalCurrency,
} from '@/src/lib/utils';
import {
  eventInputSchema,
  taskInputSchema,
  transactionInputSchema,
  type EventInput,
  type TaskInput,
  type TransactionInput,
} from '@/src/lib/validation';
import { useAppStore, type QuickAddTab } from '@/src/stores/useAppStore';
import type { AppSettings, EventCategory } from '@/src/types/models';

interface QuickAddDialogProps {
  settings: AppSettings;
}

const TABS: Array<{ id: QuickAddTab; label: string }> = [
  { id: 'task', label: 'Task' },
  { id: 'event', label: 'Event' },
  { id: 'transaction', label: 'Transaction' },
];

export function QuickAddDialog({ settings }: QuickAddDialogProps) {
  const open = useAppStore((s) => s.quickAddOpen);
  const activeTab = useAppStore((s) => s.quickAddTab);
  const closeQuickAdd = useAppStore((s) => s.closeQuickAdd);
  const setQuickAddTab = useAppStore((s) => s.setQuickAddTab);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const today = getTodayDateString(settings.timezone);

  const taskForm = useForm<TaskInput>({
    resolver: zodResolver(taskInputSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'today',
      priority: 'medium',
      category: 'Personal',
      dueDate: today,
      dueTime: '',
    },
  });

  const eventForm = useForm<EventInput>({
    resolver: zodResolver(eventInputSchema),
    defaultValues: {
      title: '',
      category: 'School',
      startDate: today,
      endDate: today,
      startTime: '09:00',
      endTime: '10:00',
      isAllDay: false,
      recurrence: 'none',
      reminderMinutes: 15,
      color: EVENT_CATEGORY_COLORS.School,
      notes: '',
    },
  });

  const txForm = useForm<TransactionInput>({
    resolver: zodResolver(transactionInputSchema),
    defaultValues: {
      type: 'expense',
      amount: 1000,
      category: 'Food',
      date: today,
      description: '',
    },
  });

  React.useEffect(() => {
    if (open) {
      setSubmitError(null);
      taskForm.reset({
        title: '',
        description: '',
        status: 'today',
        priority: 'medium',
        category: 'Personal',
        dueDate: today,
        dueTime: '',
      });
      eventForm.reset({
        title: '',
        category: 'School',
        startDate: today,
        endDate: today,
        startTime: '09:00',
        endTime: '10:00',
        isAllDay: false,
        recurrence: 'none',
        reminderMinutes: 15,
        color: EVENT_CATEGORY_COLORS.School,
        notes: '',
      });
      txForm.reset({
        type: 'expense',
        amount: 1000,
        category: 'Food',
        date: today,
        description: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, today]);

  const isAllDay = eventForm.watch('isAllDay');
  const txType = txForm.watch('type');

  const handleTaskSubmit = taskForm.handleSubmit(async (values) => {
    try {
      setSubmitError(null);
      await createTask(values);
      closeQuickAdd();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save task');
    }
  });

  const handleEventSubmit = eventForm.handleSubmit(async (values) => {
    try {
      setSubmitError(null);
      await createEvent({
        ...values,
        color: EVENT_CATEGORY_COLORS[values.category],
      });
      closeQuickAdd();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save event');
    }
  });

  const handleTxSubmit = txForm.handleSubmit(async (values) => {
    try {
      setSubmitError(null);
      await createTransaction(values);
      closeQuickAdd();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save transaction');
    }
  });

  return (
    <Dialog
      open={open}
      onClose={closeQuickAdd}
      title="Quick Add"
      description="Save directly to your local IndexedDB workspace"
    >
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#0e1117] mb-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSubmitError(null);
              setQuickAddTab(tab.id);
            }}
            className={cn(
              'min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1a1f2b] dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {submitError ? (
        <div className="mb-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
          {submitError}
        </div>
      ) : null}

      {activeTab === 'task' ? (
        <form onSubmit={handleTaskSubmit} className="space-y-3.5">
          <div>
            <Label htmlFor="quick-task-title">Task Title</Label>
            <Input
              id="quick-task-title"
              placeholder="e.g., Review JLPT N1 vocabulary"
              {...taskForm.register('title')}
              autoFocus
            />
            {taskForm.formState.errors.title ? (
              <p className="mt-1 text-xs text-red-500">{taskForm.formState.errors.title.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-task-status">List</Label>
              <Select id="quick-task-status" {...taskForm.register('status')}>
                <option value="today">Today</option>
                <option value="inbox">Inbox</option>
                <option value="upcoming">Upcoming</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-task-priority">Priority</Label>
              <Select id="quick-task-priority" {...taskForm.register('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-task-category">Category</Label>
              <Select id="quick-task-category" {...taskForm.register('category')}>
                <option value="Personal">Personal</option>
                <option value="School">School</option>
                <option value="Study">Study</option>
                <option value="Part-time Work">Part-time Work</option>
                <option value="Errands">Errands</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-task-date">Due Date</Label>
              <Input id="quick-task-date" type="date" {...taskForm.register('dueDate')} />
            </div>
          </div>

          <div>
            <Label htmlFor="quick-task-desc">Notes (optional)</Label>
            <Textarea
              id="quick-task-desc"
              placeholder="Details or checklist context..."
              {...taskForm.register('description')}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={closeQuickAdd}>
              Cancel
            </Button>
            <Button type="submit" disabled={taskForm.formState.isSubmitting}>
              Save Task
            </Button>
          </div>
        </form>
      ) : null}

      {activeTab === 'event' ? (
        <form onSubmit={handleEventSubmit} className="space-y-3.5">
          <div>
            <Label htmlFor="quick-event-title">Event Title</Label>
            <Input
              id="quick-event-title"
              placeholder="e.g., Cybersecurity Lecture / Shift"
              {...eventForm.register('title')}
              autoFocus
            />
            {eventForm.formState.errors.title ? (
              <p className="mt-1 text-xs text-red-500">
                {eventForm.formState.errors.title.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-event-category">Category</Label>
              <Select
                id="quick-event-category"
                {...eventForm.register('category', {
                  onChange: (e) => {
                    const cat = e.target.value as EventCategory;
                    eventForm.setValue('color', EVENT_CATEGORY_COLORS[cat]);
                  },
                })}
              >
                <option value="School">School</option>
                <option value="Part-time Work">Part-time Work</option>
                <option value="Study">Study</option>
                <option value="Personal">Personal</option>
                <option value="Important Deadline">Important Deadline</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-event-recurrence">Recurrence</Label>
              <Select id="quick-event-recurrence" {...eventForm.register('recurrence')}>
                <option value="none">Does not repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-event-start-date">Start Date</Label>
              <Input
                id="quick-event-start-date"
                type="date"
                {...eventForm.register('startDate')}
              />
            </div>
            <div>
              <Label htmlFor="quick-event-end-date">End Date</Label>
              <Input id="quick-event-end-date" type="date" {...eventForm.register('endDate')} />
              {eventForm.formState.errors.endDate ? (
                <p className="mt-1 text-xs text-red-500">
                  {eventForm.formState.errors.endDate.message}
                </p>
              ) : null}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 min-h-[36px] cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              {...eventForm.register('isAllDay')}
            />
            <span>All-day event</span>
          </label>

          {!isAllDay ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="quick-event-start-time">Start Time</Label>
                <Input
                  id="quick-event-start-time"
                  type="time"
                  {...eventForm.register('startTime')}
                />
              </div>
              <div>
                <Label htmlFor="quick-event-end-time">End Time</Label>
                <Input id="quick-event-end-time" type="time" {...eventForm.register('endTime')} />
              </div>
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={closeQuickAdd}>
              Cancel
            </Button>
            <Button type="submit" disabled={eventForm.formState.isSubmitting}>
              Save Event
            </Button>
          </div>
        </form>
      ) : null}

      {activeTab === 'transaction' ? (
        <form onSubmit={handleTxSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-tx-type">Type</Label>
              <Select
                id="quick-tx-type"
                {...txForm.register('type', {
                  onChange: (e) => {
                    const nextType = e.target.value as 'income' | 'expense';
                    txForm.setValue(
                      'category',
                      nextType === 'income' ? 'Part-time' : 'Food'
                    );
                  },
                })}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-tx-amount">Amount ({settings.currency})</Label>
              <Input
                id="quick-tx-amount"
                type="number"
                step={isZeroDecimalCurrency(settings.currency) ? '1' : '0.01'}
                min={isZeroDecimalCurrency(settings.currency) ? '1' : '0.01'}
                className="font-mono-num"
                {...txForm.register('amount', { valueAsNumber: true })}
              />
              {txForm.formState.errors.amount ? (
                <p className="mt-1 text-xs text-red-500">
                  {txForm.formState.errors.amount.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-tx-category">Category</Label>
              <Select id="quick-tx-category" {...txForm.register('category')}>
                {txType === 'income' ? (
                  <>
                    <option value="Part-time">Part-time</option>
                    <option value="Salary">Salary</option>
                    <option value="Other">Other</option>
                  </>
                ) : (
                  <>
                    <option value="Food">Food</option>
                    <option value="Transportation">Transportation</option>
                    <option value="Rent">Rent</option>
                    <option value="Education">Education</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Other">Other</option>
                  </>
                )}
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-tx-date">Date</Label>
              <Input id="quick-tx-date" type="date" {...txForm.register('date')} />
            </div>
          </div>

          <div>
            <Label htmlFor="quick-tx-desc">Description</Label>
            <Input
              id="quick-tx-desc"
              placeholder="e.g., Campus lunch / Convenience store"
              {...txForm.register('description')}
              autoFocus
            />
            {txForm.formState.errors.description ? (
              <p className="mt-1 text-xs text-red-500">
                {txForm.formState.errors.description.message}
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={closeQuickAdd}>
              Cancel
            </Button>
            <Button type="submit" disabled={txForm.formState.isSubmitting}>
              Save Transaction
            </Button>
          </div>
        </form>
      ) : null}
    </Dialog>
  );
}
