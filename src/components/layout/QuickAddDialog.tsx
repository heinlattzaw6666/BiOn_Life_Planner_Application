import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { createEvent, createReminder, createTask, createTransaction } from '@/src/db/database';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import {
  cn,
  EVENT_CATEGORY_COLORS,
  getTodayDateString,
  isZeroDecimalCurrency,
} from '@/src/lib/utils';
import {
  eventInputSchema,
  reminderInputSchema,
  taskInputSchema,
  transactionInputSchema,
  type EventInput,
  type ReminderInput,
  type TaskInput,
  type TransactionInput,
} from '@/src/lib/validation';
import { useAppStore, type QuickAddTab } from '@/src/stores/useAppStore';
import type { AppSettings, EventCategory } from '@/src/types/models';

interface QuickAddDialogProps {
  settings: AppSettings;
}

export function QuickAddDialog({ settings }: QuickAddDialogProps) {
  const open = useAppStore((s) => s.quickAddOpen);
  const activeTab = useAppStore((s) => s.quickAddTab);
  const closeQuickAdd = useAppStore((s) => s.closeQuickAdd);
  const setQuickAddTab = useAppStore((s) => s.setQuickAddTab);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const t = getTranslations(settings.language);
  const cat = (val: string) => translateCategory(settings.language, val);

  const tabs: Array<{ id: QuickAddTab; label: string }> = [
    { id: 'task', label: t.quickAdd.tabTask },
    { id: 'event', label: t.quickAdd.tabEvent },
    { id: 'reminder', label: t.quickAdd.tabReminder },
    { id: 'transaction', label: t.quickAdd.tabTransaction },
  ];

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

  const reminderForm = useForm<ReminderInput>({
    resolver: zodResolver(reminderInputSchema),
    defaultValues: {
      title: '',
      message: '',
      date: today,
      time: '09:00',
      recurrence: 'none',
      soundEnabled: true,
      enabled: true,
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
      reminderForm.reset({
        title: '',
        message: '',
        date: today,
        time: '09:00',
        recurrence: 'none',
        soundEnabled: true,
        enabled: true,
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

  const handleReminderSubmit = reminderForm.handleSubmit(async (values) => {
    try {
      setSubmitError(null);
      await createReminder(values);
      closeQuickAdd();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save reminder');
    }
  });

  return (
    <Dialog
      open={open}
      onClose={closeQuickAdd}
      title={t.quickAdd.title}
      description={t.quickAdd.description}
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/[0.05] mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSubmitError(null);
              setQuickAddTab(tab.id);
            }}
            className={cn(
              'min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate',
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#191d26] dark:text-slate-100'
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
            <Label htmlFor="quick-task-title">{t.quickAdd.taskTitle}</Label>
            <Input
              id="quick-task-title"
              placeholder={t.quickAdd.taskTitlePlaceholder}
              {...taskForm.register('title')}
              autoFocus
            />
            {taskForm.formState.errors.title ? (
              <p className="mt-1 text-xs text-red-500">{taskForm.formState.errors.title.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-task-status">{t.quickAdd.list}</Label>
              <Select id="quick-task-status" {...taskForm.register('status')}>
                <option value="today">{t.taskStatuses.today}</option>
                <option value="inbox">{t.taskStatuses.inbox}</option>
                <option value="upcoming">{t.taskStatuses.upcoming}</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-task-priority">{t.quickAdd.priority}</Label>
              <Select id="quick-task-priority" {...taskForm.register('priority')}>
                <option value="low">{t.priorities.low}</option>
                <option value="medium">{t.priorities.medium}</option>
                <option value="high">{t.priorities.high}</option>
                <option value="urgent">{t.priorities.urgent}</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-task-category">{t.quickAdd.category}</Label>
              <Select id="quick-task-category" {...taskForm.register('category')}>
                <option value="Personal">{cat('Personal')}</option>
                <option value="School">{cat('School')}</option>
                <option value="Study">{cat('Study')}</option>
                <option value="Part-time Work">{cat('Part-time Work')}</option>
                <option value="Errands">{cat('Errands')}</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-task-date">{t.quickAdd.dueDate}</Label>
              <Input id="quick-task-date" type="date" {...taskForm.register('dueDate')} />
            </div>
          </div>

          <div>
            <Label htmlFor="quick-task-desc">{t.quickAdd.notesOptional}</Label>
            <Textarea
              id="quick-task-desc"
              placeholder={t.quickAdd.notesPlaceholder}
              {...taskForm.register('description')}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={closeQuickAdd}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={taskForm.formState.isSubmitting}>
              {t.quickAdd.saveTask}
            </Button>
          </div>
        </form>
      ) : null}

      {activeTab === 'event' ? (
        <form onSubmit={handleEventSubmit} className="space-y-3.5">
          <div>
            <Label htmlFor="quick-event-title">{t.quickAdd.eventTitle}</Label>
            <Input
              id="quick-event-title"
              placeholder={t.quickAdd.eventTitlePlaceholder}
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
              <Label htmlFor="quick-event-category">{t.quickAdd.category}</Label>
              <Select
                id="quick-event-category"
                {...eventForm.register('category', {
                  onChange: (e) => {
                    const selected = e.target.value as EventCategory;
                    eventForm.setValue('color', EVENT_CATEGORY_COLORS[selected]);
                  },
                })}
              >
                <option value="School">{cat('School')}</option>
                <option value="Part-time Work">{cat('Part-time Work')}</option>
                <option value="Study">{cat('Study')}</option>
                <option value="Personal">{cat('Personal')}</option>
                <option value="Important Deadline">{cat('Important Deadline')}</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-event-recurrence">{t.quickAdd.recurrence}</Label>
              <Select id="quick-event-recurrence" {...eventForm.register('recurrence')}>
                <option value="none">{t.recurrence.none}</option>
                <option value="daily">{t.recurrence.daily}</option>
                <option value="weekly">{t.recurrence.weekly}</option>
                <option value="monthly">{t.recurrence.monthly}</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-event-start-date">{t.quickAdd.startDate}</Label>
              <Input
                id="quick-event-start-date"
                type="date"
                {...eventForm.register('startDate')}
              />
            </div>
            <div>
              <Label htmlFor="quick-event-end-date">{t.quickAdd.endDate}</Label>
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
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              {...eventForm.register('isAllDay')}
            />
            <span>{t.quickAdd.allDayEvent}</span>
          </label>

          {!isAllDay ? (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="quick-event-start-time">{t.quickAdd.startTime}</Label>
                <Input
                  id="quick-event-start-time"
                  type="time"
                  {...eventForm.register('startTime')}
                />
              </div>
              <div>
                <Label htmlFor="quick-event-end-time">{t.quickAdd.endTime}</Label>
                <Input id="quick-event-end-time" type="time" {...eventForm.register('endTime')} />
              </div>
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={closeQuickAdd}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={eventForm.formState.isSubmitting}>
              {t.quickAdd.saveEvent}
            </Button>
          </div>
        </form>
      ) : null}

      {activeTab === 'transaction' ? (
        <form onSubmit={handleTxSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-tx-type">{t.quickAdd.type}</Label>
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
                <option value="expense">{t.quickAdd.expense}</option>
                <option value="income">{t.quickAdd.income}</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-tx-amount">
                {t.quickAdd.amount} ({settings.currency})
              </Label>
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
              <Label htmlFor="quick-tx-category">{t.quickAdd.category}</Label>
              <Select id="quick-tx-category" {...txForm.register('category')}>
                {txType === 'income' ? (
                  <>
                    <option value="Part-time">{cat('Part-time')}</option>
                    <option value="Salary">{cat('Salary')}</option>
                    <option value="Other">{cat('Other')}</option>
                  </>
                ) : (
                  <>
                    <option value="Food">{cat('Food')}</option>
                    <option value="Transportation">{cat('Transportation')}</option>
                    <option value="Rent">{cat('Rent')}</option>
                    <option value="Education">{cat('Education')}</option>
                    <option value="Shopping">{cat('Shopping')}</option>
                    <option value="Entertainment">{cat('Entertainment')}</option>
                    <option value="Other">{cat('Other')}</option>
                  </>
                )}
              </Select>
            </div>
            <div>
              <Label htmlFor="quick-tx-date">{t.quickAdd.date}</Label>
              <Input id="quick-tx-date" type="date" {...txForm.register('date')} />
            </div>
          </div>

          <div>
            <Label htmlFor="quick-tx-desc">{t.quickAdd.txDesc}</Label>
            <Input
              id="quick-tx-desc"
              placeholder={t.quickAdd.txDescPlaceholder}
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
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={txForm.formState.isSubmitting}>
              {t.quickAdd.saveTransaction}
            </Button>
          </div>
        </form>
      ) : null}

      {activeTab === 'reminder' ? (
        <form onSubmit={handleReminderSubmit} className="space-y-3.5">
          <div>
            <Label htmlFor="quick-rem-title">{t.reminders.reminderTitle}</Label>
            <Input
              id="quick-rem-title"
              placeholder={t.reminders.titlePlaceholder}
              {...reminderForm.register('title')}
              autoFocus
            />
            {reminderForm.formState.errors.title ? (
              <p className="mt-1 text-xs text-red-500">
                {reminderForm.formState.errors.title.message}
              </p>
            ) : null}
          </div>

          <div>
            <Label htmlFor="quick-rem-message">{t.reminders.customMessage}</Label>
            <Textarea
              id="quick-rem-message"
              rows={2}
              placeholder={t.reminders.messagePlaceholder}
              {...reminderForm.register('message')}
            />
            {reminderForm.formState.errors.message ? (
              <p className="mt-1 text-xs text-red-500">
                {reminderForm.formState.errors.message.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="quick-rem-date">{t.reminders.date}</Label>
              <Input id="quick-rem-date" type="date" {...reminderForm.register('date')} />
            </div>
            <div>
              <Label htmlFor="quick-rem-time">{t.reminders.time}</Label>
              <Input id="quick-rem-time" type="time" {...reminderForm.register('time')} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <Label htmlFor="quick-rem-repeat">{t.reminders.repeat}</Label>
              <Select id="quick-rem-repeat" {...reminderForm.register('recurrence')}>
                <option value="none">{t.recurrence.none}</option>
                <option value="daily">{t.recurrence.daily}</option>
                <option value="weekly">{t.recurrence.weekly}</option>
                <option value="monthly">{t.recurrence.monthly}</option>
              </Select>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 min-h-[40px] cursor-pointer">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                {...reminderForm.register('soundEnabled')}
              />
              <span>{t.reminders.soundChime}</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={closeQuickAdd}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={reminderForm.formState.isSubmitting}>
              {t.reminders.saveReminder}
            </Button>
          </div>
        </form>
      ) : null}
    </Dialog>
  );
}
