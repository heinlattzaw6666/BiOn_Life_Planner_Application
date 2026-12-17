import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  Budget,
  CalendarEvent,
  CustomCategoryScope,
  CustomReminder,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  Project,
  RecurringTransaction,
  RecurringTransactionFrequency,
  SavingEntry,
  SavingsGoal,
  StudySession,
  Subject,
  TaskItem,
  Transaction,
} from '@/src/types/models';
import { DEFAULT_CATEGORIES_BY_SCOPE } from '@/src/lib/categories';
import { DEMO_ID_PREFIX, buildDemoDataset } from '@/src/lib/demoData';
import { resolveMobileNavTabs } from '@/src/lib/navigation';
import { generateId, getAddDaysDateString, getTodayDateString } from '@/src/lib/utils';
import {
  backupPayloadSchema,
  budgetInputSchema,
  eventInputSchema,
  goalInputSchema,
  habitInputSchema,
  journalEntryInputSchema,
  projectInputSchema,
  recurringTransactionInputSchema,
  reminderInputSchema,
  savingEntryInputSchema,
  savingsGoalInputSchema,
  settingsPatchSchema,
  studySessionInputSchema,
  subjectInputSchema,
  taskInputSchema,
  transactionInputSchema,
  type BackupPayload,
  type BudgetInput,
  type EventInput,
  type GoalInput,
  type HabitInput,
  type JournalEntryInput,
  type ProjectInput,
  type RecurringTransactionInput,
  type ReminderInput,
  type SavingEntryInput,
  type SavingsGoalInput,
  type SettingsPatch,
  type StudySessionInput,
  type SubjectInput,
  type TaskInput,
  type TransactionInput,
} from '@/src/lib/validation';

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'app-settings',
  theme: 'dark',
  language: 'en',
  dateFormat: 'ja-JP',
  firstDayOfWeek: 'monday',
  currency: 'JPY',
  timezone: 'Asia/Tokyo',
  notificationsEnabled: false,
  holidayCalendars: ['en', 'ja', 'my'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export class MyLifeDatabase extends Dexie {
  events!: Table<CalendarEvent, string>;
  tasks!: Table<TaskItem, string>;
  subjects!: Table<Subject, string>;
  studySessions!: Table<StudySession, string>;
  habits!: Table<Habit, string>;
  habitLogs!: Table<HabitLog, string>;
  transactions!: Table<Transaction, string>;
  recurringTransactions!: Table<RecurringTransaction, string>;
  budgets!: Table<Budget, string>;
  savingsGoals!: Table<SavingsGoal, string>;
  savingEntries!: Table<SavingEntry, string>;
  journalEntries!: Table<JournalEntry, string>;
  goals!: Table<Goal, string>;
  projects!: Table<Project, string>;
  reminders!: Table<CustomReminder, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('MyLifeDB');

    // Schema v1: All 12 local personal productivity tables
    this.version(1).stores({
      events: 'id, category, startDate, endDate, recurrence, createdAt',
      tasks: 'id, status, priority, category, dueDate, linkedEventId, createdAt',
      subjects: 'id, name, archived, createdAt',
      studySessions: 'id, subjectId, date, mode, createdAt',
      habits: 'id, category, targetFrequency, archived, createdAt',
      habitLogs: 'id, habitId, date, completed, [habitId+date], createdAt',
      transactions: 'id, type, category, date, createdAt',
      budgets: 'id, month, category, [month+category], createdAt',
      journalEntries: 'id, date, mood, createdAt',
      goals: 'id, category, status, targetDate, createdAt',
      projects: 'id, goalId, status, targetDate, createdAt',
      settings: 'id',
    });

    // Schema v2: Add offline Custom Reminders table
    this.version(2).stores({
      events: 'id, category, startDate, endDate, recurrence, createdAt',
      tasks: 'id, status, priority, category, dueDate, linkedEventId, createdAt',
      subjects: 'id, name, archived, createdAt',
      studySessions: 'id, subjectId, date, mode, createdAt',
      habits: 'id, category, targetFrequency, archived, createdAt',
      habitLogs: 'id, habitId, date, completed, [habitId+date], createdAt',
      transactions: 'id, type, category, date, createdAt',
      budgets: 'id, month, category, [month+category], createdAt',
      journalEntries: 'id, date, mood, createdAt',
      goals: 'id, category, status, targetDate, createdAt',
      projects: 'id, goalId, status, targetDate, createdAt',
      reminders: 'id, date, time, enabled, completed, recurrence, createdAt',
      settings: 'id',
    });

    // Schema v3: Add Recurring Transactions table and recurringRuleId index on transactions
    this.version(3).stores({
      events: 'id, category, startDate, endDate, recurrence, createdAt',
      tasks: 'id, status, priority, category, dueDate, linkedEventId, createdAt',
      subjects: 'id, name, archived, createdAt',
      studySessions: 'id, subjectId, date, mode, createdAt',
      habits: 'id, category, targetFrequency, archived, createdAt',
      habitLogs: 'id, habitId, date, completed, [habitId+date], createdAt',
      transactions: 'id, type, category, date, recurringRuleId, createdAt',
      recurringTransactions: 'id, type, frequency, enabled, nextDueDate, createdAt',
      budgets: 'id, month, category, [month+category], createdAt',
      journalEntries: 'id, date, mood, createdAt',
      goals: 'id, category, status, targetDate, createdAt',
      projects: 'id, goalId, status, targetDate, createdAt',
      reminders: 'id, date, time, enabled, completed, recurrence, createdAt',
      settings: 'id',
    });

    // Schema v4: Add standalone Savings Goals and Saving Entries tables
    this.version(4).stores({
      events: 'id, category, startDate, endDate, recurrence, createdAt',
      tasks: 'id, status, priority, category, dueDate, linkedEventId, createdAt',
      subjects: 'id, name, archived, createdAt',
      studySessions: 'id, subjectId, date, mode, createdAt',
      habits: 'id, category, targetFrequency, archived, createdAt',
      habitLogs: 'id, habitId, date, completed, [habitId+date], createdAt',
      transactions: 'id, type, category, date, recurringRuleId, createdAt',
      recurringTransactions: 'id, type, frequency, enabled, nextDueDate, createdAt',
      budgets: 'id, month, category, [month+category], createdAt',
      savingsGoals: 'id, archived, createdAt',
      savingEntries: 'id, goalId, type, date, createdAt',
      journalEntries: 'id, date, mood, createdAt',
      goals: 'id, category, status, targetDate, createdAt',
      projects: 'id, goalId, status, targetDate, createdAt',
      reminders: 'id, date, time, enabled, completed, recurrence, createdAt',
      settings: 'id',
    });
  }
}

export const db = new MyLifeDatabase();

export async function initializeDatabase(): Promise<AppSettings> {
  try {
    return await db.transaction('rw', db.settings, async () => {
      const existing = await db.settings.get('app-settings');
      if (existing) {
        return existing;
      }
      const now = new Date().toISOString();
      const initial: AppSettings = {
        ...DEFAULT_SETTINGS,
        createdAt: now,
        updatedAt: now,
      };
      await db.settings.put(initial);
      return initial;
    });
  } catch (error) {
    console.error('Failed to initialize IndexedDB:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function updateAppSettings(patch: SettingsPatch): Promise<AppSettings> {
  const validated = settingsPatchSchema.parse(patch);
  return db.transaction('rw', db.settings, async () => {
    const current = (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;
    const mergedCustomCategories = validated.customCategories
      ? {
          ...(current.customCategories ?? {}),
          ...validated.customCategories,
        }
      : current.customCategories;

    const updated: AppSettings = {
      ...current,
      ...validated,
      customCategories: mergedCustomCategories,
      mobileNavTabs: validated.mobileNavTabs
        ? resolveMobileNavTabs(validated.mobileNavTabs)
        : current.mobileNavTabs,
      id: 'app-settings',
      updatedAt: new Date().toISOString(),
    };
    await db.settings.put(updated);
    return updated;
  });
}

export async function addCustomCategory(
  scope: CustomCategoryScope,
  rawName: string
): Promise<string> {
  const trimmed = rawName.trim();
  if (!trimmed) {
    throw new Error('Category name is required');
  }
  if (trimmed.length > 50) {
    throw new Error('Category name is too long (max 50 characters)');
  }

  return db.transaction('rw', db.settings, async () => {
    const current = (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;
    const defaults = DEFAULT_CATEGORIES_BY_SCOPE[scope];
    const existingDefault = defaults.find((d) => d.toLowerCase() === trimmed.toLowerCase());
    if (existingDefault) {
      return existingDefault;
    }

    const currentScopeList = current.customCategories?.[scope] ?? [];
    const existingCustom = currentScopeList.find(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    );
    if (existingCustom) {
      return existingCustom;
    }

    const nextScopeList = [...currentScopeList, trimmed].slice(0, 50);
    const updated: AppSettings = {
      ...current,
      customCategories: {
        ...(current.customCategories ?? {}),
        [scope]: nextScopeList,
      },
      id: 'app-settings',
      updatedAt: new Date().toISOString(),
    };
    await db.settings.put(updated);
    return trimmed;
  });
}

export async function removeCustomCategory(
  scope: CustomCategoryScope,
  categoryName: string
): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    const current = (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;
    const currentScopeList = current.customCategories?.[scope] ?? [];
    const nextScopeList = currentScopeList.filter(
      (item) => item.toLowerCase() !== categoryName.trim().toLowerCase()
    );
    const updated: AppSettings = {
      ...current,
      customCategories: {
        ...(current.customCategories ?? {}),
        [scope]: nextScopeList,
      },
      id: 'app-settings',
      updatedAt: new Date().toISOString(),
    };
    await db.settings.put(updated);
  });
}

export async function createEvent(input: EventInput): Promise<CalendarEvent> {
  const validated = eventInputSchema.parse(input);
  const now = new Date().toISOString();
  const record: CalendarEvent = {
    id: generateId(),
    title: validated.title,
    category: validated.category,
    startDate: validated.startDate,
    endDate: validated.endDate,
    startTime: validated.isAllDay ? undefined : validated.startTime,
    endTime: validated.isAllDay ? undefined : validated.endTime,
    isAllDay: validated.isAllDay,
    recurrence: validated.recurrence,
    reminderMinutes: validated.reminderMinutes,
    color: validated.color,
    notes: validated.notes,
    reminderMessage: validated.reminderMessage?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };
  await db.events.add(record);
  return record;
}

export async function updateEvent(id: string, input: EventInput): Promise<CalendarEvent> {
  const validated = eventInputSchema.parse(input);
  return db.transaction('rw', db.events, async () => {
    const existing = await db.events.get(id);
    if (!existing) throw new Error('Event not found');
    const updated: CalendarEvent = {
      ...existing,
      title: validated.title,
      category: validated.category,
      startDate: validated.startDate,
      endDate: validated.endDate,
      startTime: validated.isAllDay ? undefined : validated.startTime,
      endTime: validated.isAllDay ? undefined : validated.endTime,
      isAllDay: validated.isAllDay,
      recurrence: validated.recurrence,
      reminderMinutes: validated.reminderMinutes,
      color: validated.color,
      notes: validated.notes,
      reminderMessage: validated.reminderMessage?.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };
    await db.events.put(updated);
    return updated;
  });
}

export async function deleteEvent(id: string): Promise<void> {
  await db.transaction('rw', [db.events, db.tasks], async () => {
    await db.events.delete(id);
    // Unlink any tasks referencing this deleted event without deleting the tasks
    const linkedTasks = await db.tasks.where('linkedEventId').equals(id).toArray();
    for (const task of linkedTasks) {
      await db.tasks.update(task.id, { linkedEventId: undefined });
    }
  });
}

export async function createReminder(input: ReminderInput): Promise<CustomReminder> {
  const validated = reminderInputSchema.parse(input);
  const now = new Date().toISOString();
  const record: CustomReminder = {
    id: generateId(),
    title: validated.title,
    message: validated.message,
    date: validated.date,
    time: validated.time,
    recurrence: validated.recurrence,
    soundEnabled: validated.soundEnabled,
    enabled: validated.enabled ?? true,
    completed: false,
    snoozedUntilMs: null,
    createdAt: now,
    updatedAt: now,
  };
  await db.reminders.add(record);
  return record;
}

export async function updateReminder(id: string, input: ReminderInput): Promise<CustomReminder> {
  const validated = reminderInputSchema.parse(input);
  return db.transaction('rw', db.reminders, async () => {
    const existing = await db.reminders.get(id);
    if (!existing) throw new Error('Reminder not found');
    const scheduleChanged =
      existing.date !== validated.date ||
      existing.time !== validated.time ||
      existing.recurrence !== validated.recurrence;
    const updated: CustomReminder = {
      ...existing,
      title: validated.title,
      message: validated.message,
      date: validated.date,
      time: validated.time,
      recurrence: validated.recurrence,
      soundEnabled: validated.soundEnabled,
      enabled: validated.enabled ?? existing.enabled,
      lastTriggeredDate: scheduleChanged ? undefined : existing.lastTriggeredDate,
      snoozedUntilMs: scheduleChanged ? null : existing.snoozedUntilMs,
      updatedAt: new Date().toISOString(),
    };
    await db.reminders.put(updated);
    return updated;
  });
}

export async function toggleReminderEnabled(id: string): Promise<void> {
  await db.transaction('rw', db.reminders, async () => {
    const existing = await db.reminders.get(id);
    if (!existing) return;
    await db.reminders.update(id, {
      enabled: !existing.enabled,
      updatedAt: new Date().toISOString(),
    });
  });
}

export async function toggleReminderCompleted(id: string): Promise<void> {
  await db.transaction('rw', db.reminders, async () => {
    const existing = await db.reminders.get(id);
    if (!existing) return;
    await db.reminders.update(id, {
      completed: !existing.completed,
      snoozedUntilMs: null,
      updatedAt: new Date().toISOString(),
    });
  });
}

export async function markReminderTriggered(id: string, date: string): Promise<void> {
  await db.reminders.update(id, {
    lastTriggeredDate: date,
    snoozedUntilMs: null,
    updatedAt: new Date().toISOString(),
  });
}

export async function snoozeCustomReminder(id: string, minutes = 10): Promise<void> {
  await db.reminders.update(id, {
    snoozedUntilMs: Date.now() + minutes * 60_000,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteReminder(id: string): Promise<void> {
  await db.reminders.delete(id);
}

export async function createTask(input: TaskInput): Promise<TaskItem> {
  const validated = taskInputSchema.parse(input);
  const now = new Date().toISOString();
  const record: TaskItem = {
    id: generateId(),
    title: validated.title,
    description: validated.description,
    status: validated.status,
    priority: validated.priority,
    category: validated.category,
    dueDate: validated.dueDate || undefined,
    dueTime: validated.dueTime || undefined,
    linkedEventId: validated.linkedEventId || undefined,
    subtasks: validated.subtasks ?? [],
    pinned: validated.pinned ?? false,
    pinnedAt: validated.pinned ? validated.pinnedAt ?? now : undefined,
    completedAt: validated.status === 'completed' ? now : null,
    createdAt: now,
    updatedAt: now,
  };
  await db.tasks.add(record);
  return record;
}

export async function updateTask(id: string, input: TaskInput): Promise<TaskItem> {
  const validated = taskInputSchema.parse(input);
  return db.transaction('rw', db.tasks, async () => {
    const existing = await db.tasks.get(id);
    if (!existing) throw new Error('Task not found');
    const now = new Date().toISOString();
    const isNowCompleted = validated.status === 'completed';
    const nextPreviousStatus = isNowCompleted
      ? existing.status !== 'completed'
        ? existing.status
        : existing.previousStatus
      : undefined;
    const nextPinned = validated.pinned ?? existing.pinned ?? false;
    const updated: TaskItem = {
      ...existing,
      title: validated.title,
      description: validated.description,
      status: validated.status,
      priority: validated.priority,
      category: validated.category,
      dueDate: validated.dueDate || undefined,
      dueTime: validated.dueTime || undefined,
      linkedEventId: validated.linkedEventId || undefined,
      subtasks: validated.subtasks ?? existing.subtasks,
      pinned: nextPinned,
      pinnedAt: nextPinned ? validated.pinnedAt ?? existing.pinnedAt ?? now : undefined,
      previousStatus: nextPreviousStatus,
      completedAt: isNowCompleted ? existing.completedAt ?? now : null,
      updatedAt: now,
    };
    await db.tasks.put(updated);
    return updated;
  });
}

export async function toggleTaskPin(taskId: string): Promise<boolean> {
  return db.transaction('rw', db.tasks, async () => {
    const task = await db.tasks.get(taskId);
    if (!task) return false;
    const nextPinned = !task.pinned;
    const now = new Date().toISOString();
    await db.tasks.update(taskId, {
      pinned: nextPinned,
      pinnedAt: nextPinned ? now : undefined,
      updatedAt: now,
    });
    return nextPinned;
  });
}

export async function deleteTask(id: string): Promise<void> {
  await db.tasks.delete(id);
}

export async function toggleTaskCompletion(taskId: string): Promise<void> {
  await db.transaction('rw', db.tasks, async () => {
    const task = await db.tasks.get(taskId);
    if (!task) return;
    const isCompleted = task.status === 'completed';
    const now = new Date().toISOString();
    await db.tasks.update(taskId, {
      status: isCompleted ? task.previousStatus ?? 'today' : 'completed',
      previousStatus: isCompleted ? undefined : task.status !== 'completed' ? task.status : task.previousStatus,
      completedAt: isCompleted ? null : now,
      updatedAt: now,
    });
  });
}

export async function createTransaction(input: TransactionInput): Promise<Transaction> {
  const validated = transactionInputSchema.parse(input);
  const record: Transaction = {
    id: generateId(),
    type: validated.type,
    amount: validated.amount,
    category: validated.category,
    date: validated.date,
    description: validated.description,
    createdAt: new Date().toISOString(),
  };
  await db.transactions.add(record);
  return record;
}

export async function updateTransaction(
  id: string,
  input: TransactionInput
): Promise<Transaction> {
  const validated = transactionInputSchema.parse(input);
  return db.transaction('rw', db.transactions, async () => {
    const existing = await db.transactions.get(id);
    if (!existing) {
      throw new Error('Transaction not found');
    }
    const updated: Transaction = {
      ...existing,
      type: validated.type,
      amount: validated.amount,
      category: validated.category,
      date: validated.date,
      description: validated.description,
    };
    await db.transactions.put(updated);
    return updated;
  });
}

export async function deleteTransaction(id: string): Promise<void> {
  await db.transactions.delete(id);
}

export function advanceRecurringDate(
  currentYmd: string,
  startDate: string,
  frequency: RecurringTransactionFrequency
): string {
  if (frequency === 'daily') {
    return getAddDaysDateString(currentYmd, 1);
  }
  if (frequency === 'weekly') {
    return getAddDaysDateString(currentYmd, 7);
  }

  const [cy, cm] = currentYmd.split('-').map(Number);
  const [, sm, sd] = startDate.split('-').map(Number);

  if (frequency === 'monthly') {
    let ny = cy;
    let nm = cm + 1;
    if (nm > 12) {
      ny += 1;
      nm = 1;
    }
    const maxDay = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
    const nd = Math.min(sd || 1, maxDay);
    return `${ny}-${String(nm).padStart(2, '0')}-${String(nd).padStart(2, '0')}`;
  }

  // yearly
  const ny = cy + 1;
  const targetMonth = sm || cm;
  const maxDay = new Date(Date.UTC(ny, targetMonth, 0)).getUTCDate();
  const nd = Math.min(sd || 1, maxDay);
  return `${ny}-${String(targetMonth).padStart(2, '0')}-${String(nd).padStart(2, '0')}`;
}

function fastForwardNextDueDate(
  nextDueDate: string,
  startDate: string,
  frequency: RecurringTransactionFrequency,
  targetToday: string
): string {
  let cursor = nextDueDate;
  let guard = 0;
  while (cursor < targetToday && guard < 3660) {
    const nextCursor = advanceRecurringDate(cursor, startDate, frequency);
    if (nextCursor <= cursor) break;
    cursor = nextCursor;
    guard += 1;
  }
  return cursor;
}

export async function syncRecurringTransactions(todayYmd?: string): Promise<number> {
  const settings = (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;
  const targetToday = todayYmd ?? getTodayDateString(settings.timezone);

  return db.transaction('rw', [db.recurringTransactions, db.transactions], async () => {
    const rules = await db.recurringTransactions.toArray();
    let createdCount = 0;
    const now = new Date().toISOString();

    for (const rule of rules) {
      if (!rule.enabled || rule.nextDueDate > targetToday) {
        continue;
      }

      const existingForRule = await db.transactions
        .where('recurringRuleId')
        .equals(rule.id)
        .toArray();
      const existingDates = new Set(existingForRule.map((item) => item.date));

      let cursor = rule.nextDueDate;
      let lastGeneratedDate = rule.lastGeneratedDate;
      let iterations = 0;

      while (cursor <= targetToday && iterations < 3660) {
        if (!existingDates.has(cursor)) {
          await db.transactions.add({
            id: generateId(),
            type: rule.type,
            amount: rule.amount,
            category: rule.category,
            date: cursor,
            description: rule.description,
            recurringRuleId: rule.id,
            createdAt: now,
          });
          existingDates.add(cursor);
          createdCount += 1;
        }
        lastGeneratedDate = cursor;
        const nextCursor = advanceRecurringDate(cursor, rule.startDate, rule.frequency);
        if (nextCursor <= cursor) break;
        cursor = nextCursor;
        iterations += 1;
      }

      await db.recurringTransactions.update(rule.id, {
        nextDueDate: cursor,
        lastGeneratedDate,
        updatedAt: now,
      });
    }

    return createdCount;
  });
}

export async function createRecurringTransaction(
  input: RecurringTransactionInput,
  todayYmd?: string
): Promise<RecurringTransaction> {
  const validated = recurringTransactionInputSchema.parse(input);
  const now = new Date().toISOString();
  const record: RecurringTransaction = {
    id: generateId(),
    type: validated.type,
    amount: validated.amount,
    category: validated.category,
    description: validated.description,
    frequency: validated.frequency,
    startDate: validated.startDate,
    nextDueDate: validated.startDate,
    enabled: validated.enabled,
    createdAt: now,
    updatedAt: now,
  };
  await db.recurringTransactions.add(record);
  if (record.enabled) {
    await syncRecurringTransactions(todayYmd);
  }
  return (await db.recurringTransactions.get(record.id)) ?? record;
}

export async function updateRecurringTransaction(
  id: string,
  input: RecurringTransactionInput,
  todayYmd?: string
): Promise<RecurringTransaction> {
  const validated = recurringTransactionInputSchema.parse(input);
  const settings = (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;
  const targetToday = todayYmd ?? getTodayDateString(settings.timezone);

  const updated = await db.transaction('rw', db.recurringTransactions, async () => {
    const existing = await db.recurringTransactions.get(id);
    if (!existing) {
      throw new Error('Recurring transaction not found');
    }
    const scheduleChanged =
      existing.startDate !== validated.startDate ||
      existing.frequency !== validated.frequency;
    let nextDueDate = scheduleChanged ? validated.startDate : existing.nextDueDate;
    if (!scheduleChanged && !existing.enabled && validated.enabled && nextDueDate < targetToday) {
      nextDueDate = fastForwardNextDueDate(
        nextDueDate,
        validated.startDate,
        validated.frequency,
        targetToday
      );
    }
    const nextRecord: RecurringTransaction = {
      ...existing,
      type: validated.type,
      amount: validated.amount,
      category: validated.category,
      description: validated.description,
      frequency: validated.frequency,
      startDate: validated.startDate,
      nextDueDate,
      enabled: validated.enabled,
      updatedAt: new Date().toISOString(),
    };
    await db.recurringTransactions.put(nextRecord);
    return nextRecord;
  });

  if (updated.enabled) {
    await syncRecurringTransactions(targetToday);
  }
  return (await db.recurringTransactions.get(id)) ?? updated;
}

export async function toggleRecurringTransactionEnabled(
  id: string,
  todayYmd?: string
): Promise<boolean> {
  const settings = (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;
  const targetToday = todayYmd ?? getTodayDateString(settings.timezone);

  const nextEnabled = await db.transaction('rw', db.recurringTransactions, async () => {
    const existing = await db.recurringTransactions.get(id);
    if (!existing) return false;
    const enabled = !existing.enabled;
    const nextDueDate =
      enabled && existing.nextDueDate < targetToday
        ? fastForwardNextDueDate(
            existing.nextDueDate,
            existing.startDate,
            existing.frequency,
            targetToday
          )
        : existing.nextDueDate;
    await db.recurringTransactions.update(id, {
      enabled,
      nextDueDate,
      updatedAt: new Date().toISOString(),
    });
    return enabled;
  });

  if (nextEnabled) {
    await syncRecurringTransactions(targetToday);
  }
  return nextEnabled;
}

export async function deleteRecurringTransaction(id: string): Promise<void> {
  await db.recurringTransactions.delete(id);
}

export async function upsertBudget(input: BudgetInput): Promise<Budget> {
  const validated = budgetInputSchema.parse(input);
  return db.transaction('rw', db.budgets, async () => {
    const existing = await db.budgets
      .where('[month+category]')
      .equals([validated.month, validated.category])
      .first();

    if (existing) {
      const updated: Budget = {
        ...existing,
        limitAmount: validated.limitAmount,
      };
      await db.budgets.put(updated);
      return updated;
    }

    const record: Budget = {
      id: generateId(),
      month: validated.month,
      category: validated.category,
      limitAmount: validated.limitAmount,
      createdAt: new Date().toISOString(),
    };
    await db.budgets.add(record);
    return record;
  });
}

export async function deleteBudget(id: string): Promise<void> {
  await db.budgets.delete(id);
}

export async function createSavingsGoal(
  input: SavingsGoalInput,
  initialDateYmd?: string
): Promise<SavingsGoal> {
  const validated = savingsGoalInputSchema.parse(input);
  const now = new Date().toISOString();
  const settings = (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;
  const entryDate = initialDateYmd ?? getTodayDateString(settings.timezone);

  const record: SavingsGoal = {
    id: generateId(),
    name: validated.name,
    targetAmount: validated.targetAmount,
    color: validated.color,
    notes: validated.notes?.trim() || undefined,
    archived: false,
    createdAt: now,
    updatedAt: now,
  };

  await db.transaction('rw', [db.savingsGoals, db.savingEntries], async () => {
    await db.savingsGoals.add(record);
    if (validated.initialAmount && validated.initialAmount > 0) {
      await db.savingEntries.add({
        id: generateId(),
        goalId: record.id,
        type: 'deposit',
        amount: validated.initialAmount,
        date: entryDate,
        note: validated.notes?.trim() || undefined,
        createdAt: now,
        updatedAt: now,
      });
    }
  });

  return record;
}

export async function updateSavingsGoal(
  id: string,
  input: Omit<SavingsGoalInput, 'initialAmount'>
): Promise<SavingsGoal> {
  const validated = savingsGoalInputSchema.omit({ initialAmount: true }).parse(input);
  return db.transaction('rw', db.savingsGoals, async () => {
    const existing = await db.savingsGoals.get(id);
    if (!existing) {
      throw new Error('Savings goal not found');
    }
    const updated: SavingsGoal = {
      ...existing,
      name: validated.name,
      targetAmount: validated.targetAmount,
      color: validated.color,
      notes: validated.notes?.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };
    await db.savingsGoals.put(updated);
    return updated;
  });
}

export async function deleteSavingsGoal(id: string): Promise<void> {
  await db.transaction('rw', [db.savingsGoals, db.savingEntries], async () => {
    await db.savingEntries.where('goalId').equals(id).delete();
    await db.savingsGoals.delete(id);
  });
}

export async function createSavingEntry(input: SavingEntryInput): Promise<SavingEntry> {
  const validated = savingEntryInputSchema.parse(input);
  const now = new Date().toISOString();

  return db.transaction('rw', [db.savingsGoals, db.savingEntries], async () => {
    const goal = await db.savingsGoals.get(validated.goalId);
    if (!goal) {
      throw new Error('Savings goal not found');
    }

    if (validated.type === 'withdraw') {
      const existingEntries = await db.savingEntries
        .where('goalId')
        .equals(validated.goalId)
        .toArray();
      const currentBalance = existingEntries.reduce(
        (sum, entry) => (entry.type === 'deposit' ? sum + entry.amount : sum - entry.amount),
        0
      );
      if (validated.amount > currentBalance) {
        throw new Error('Insufficient balance in selected savings goal');
      }
    }

    const record: SavingEntry = {
      id: generateId(),
      goalId: validated.goalId,
      type: validated.type,
      amount: validated.amount,
      date: validated.date,
      note: validated.note?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    await db.savingEntries.add(record);
    return record;
  });
}

export async function updateSavingEntry(
  id: string,
  input: SavingEntryInput
): Promise<SavingEntry> {
  const validated = savingEntryInputSchema.parse(input);
  return db.transaction('rw', [db.savingsGoals, db.savingEntries], async () => {
    const existing = await db.savingEntries.get(id);
    if (!existing) {
      throw new Error('Saving entry not found');
    }
    const goal = await db.savingsGoals.get(validated.goalId);
    if (!goal) {
      throw new Error('Savings goal not found');
    }

    const updated: SavingEntry = {
      ...existing,
      goalId: validated.goalId,
      type: validated.type,
      amount: validated.amount,
      date: validated.date,
      note: validated.note?.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    const affectedGoalIds = Array.from(new Set([existing.goalId, validated.goalId]));
    for (const affectedGoalId of affectedGoalIds) {
      const entries = await db.savingEntries.where('goalId').equals(affectedGoalId).toArray();
      let balance = 0;
      for (const entry of entries) {
        if (entry.id === id) continue;
        balance += entry.type === 'deposit' ? entry.amount : -entry.amount;
      }
      if (updated.goalId === affectedGoalId) {
        balance += updated.type === 'deposit' ? updated.amount : -updated.amount;
      }
      if (balance < 0) {
        if (affectedGoalId === validated.goalId && validated.type === 'withdraw') {
          throw new Error('Insufficient balance in selected savings goal');
        }
        throw new Error(
          'Cannot reduce or move deposit because existing withdrawals exceed the remaining balance'
        );
      }
    }

    await db.savingEntries.put(updated);
    return updated;
  });
}

export async function deleteSavingEntry(id: string): Promise<void> {
  await db.transaction('rw', db.savingEntries, async () => {
    const existing = await db.savingEntries.get(id);
    if (!existing) return;

    if (existing.type === 'deposit') {
      const goalEntries = await db.savingEntries.where('goalId').equals(existing.goalId).toArray();
      const remainingBalance = goalEntries
        .filter((entry) => entry.id !== id)
        .reduce(
          (sum, entry) => (entry.type === 'deposit' ? sum + entry.amount : sum - entry.amount),
          0
        );
      if (remainingBalance < 0) {
        throw new Error(
          'Cannot delete deposit because existing withdrawals exceed the remaining balance'
        );
      }
    }

    await db.savingEntries.delete(id);
  });
}

export async function saveJournalEntry(input: JournalEntryInput): Promise<JournalEntry> {
  const validated = journalEntryInputSchema.parse(input);
  const now = new Date().toISOString();

  return db.transaction('rw', db.journalEntries, async () => {
    if (validated.id) {
      const existing = await db.journalEntries.get(validated.id);
      if (existing) {
        const nextPinned = validated.pinned ?? existing.pinned ?? false;
        const updated: JournalEntry = {
          ...existing,
          date: validated.date,
          title: validated.title,
          content: validated.content,
          learned: validated.learned ?? '',
          improve: validated.improve ?? '',
          mood: validated.mood,
          pinned: nextPinned,
          pinnedAt: nextPinned ? validated.pinnedAt ?? existing.pinnedAt ?? now : undefined,
          updatedAt: now,
        };
        await db.journalEntries.put(updated);
        return updated;
      }
    }

    const nextPinned = validated.pinned ?? false;
    const record: JournalEntry = {
      id: validated.id ?? generateId(),
      date: validated.date,
      title: validated.title,
      content: validated.content,
      learned: validated.learned ?? '',
      improve: validated.improve ?? '',
      mood: validated.mood,
      pinned: nextPinned,
      pinnedAt: nextPinned ? validated.pinnedAt ?? now : undefined,
      createdAt: now,
      updatedAt: now,
    };
    await db.journalEntries.add(record);
    return record;
  });
}

export async function toggleJournalPin(id: string): Promise<boolean> {
  return db.transaction('rw', db.journalEntries, async () => {
    const entry = await db.journalEntries.get(id);
    if (!entry) return false;
    const nextPinned = !entry.pinned;
    const now = new Date().toISOString();
    await db.journalEntries.update(id, {
      pinned: nextPinned,
      pinnedAt: nextPinned ? now : undefined,
      updatedAt: now,
    });
    return nextPinned;
  });
}

export async function deleteJournalEntry(id: string): Promise<void> {
  await db.journalEntries.delete(id);
}

export async function createSubject(input: SubjectInput): Promise<Subject> {
  const validated = subjectInputSchema.parse(input);
  const record: Subject = {
    id: generateId(),
    name: validated.name,
    color: validated.color,
    targetHours: validated.targetHours,
    archived: false,
    createdAt: new Date().toISOString(),
  };
  await db.subjects.add(record);
  return record;
}

export async function updateSubject(id: string, input: SubjectInput): Promise<Subject> {
  const validated = subjectInputSchema.parse(input);
  return db.transaction('rw', db.subjects, async () => {
    const existing = await db.subjects.get(id);
    if (!existing) throw new Error('Subject not found');
    const updated: Subject = {
      ...existing,
      name: validated.name,
      color: validated.color,
      targetHours: validated.targetHours,
    };
    await db.subjects.put(updated);
    return updated;
  });
}

export async function deleteSubject(id: string): Promise<void> {
  await db.transaction('rw', [db.subjects, db.studySessions], async () => {
    await db.subjects.delete(id);
    await db.studySessions.where('subjectId').equals(id).delete();
  });
}

export async function createStudySession(input: StudySessionInput): Promise<StudySession> {
  const validated = studySessionInputSchema.parse(input);
  const record: StudySession = {
    id: generateId(),
    subjectId: validated.subjectId,
    date: validated.date,
    durationMinutes: validated.durationMinutes,
    mode: validated.mode,
    notes: validated.notes,
    createdAt: new Date().toISOString(),
  };
  await db.studySessions.add(record);
  return record;
}

export async function deleteStudySession(id: string): Promise<void> {
  await db.studySessions.delete(id);
}

export async function createHabit(input: HabitInput): Promise<Habit> {
  const validated = habitInputSchema.parse(input);
  const record: Habit = {
    id: generateId(),
    name: validated.name,
    category: validated.category,
    targetFrequency: validated.targetFrequency,
    color: validated.color,
    archived: false,
    createdAt: new Date().toISOString(),
  };
  await db.habits.add(record);
  return record;
}

export async function updateHabit(id: string, input: HabitInput): Promise<Habit> {
  const validated = habitInputSchema.parse(input);
  return db.transaction('rw', db.habits, async () => {
    const existing = await db.habits.get(id);
    if (!existing) throw new Error('Habit not found');
    const updated: Habit = {
      ...existing,
      name: validated.name,
      category: validated.category,
      targetFrequency: validated.targetFrequency,
      color: validated.color,
    };
    await db.habits.put(updated);
    return updated;
  });
}

export async function deleteHabit(id: string): Promise<void> {
  await db.transaction('rw', [db.habits, db.habitLogs], async () => {
    await db.habits.delete(id);
    await db.habitLogs.where('habitId').equals(id).delete();
  });
}

export async function toggleHabitLog(habitId: string, date: string): Promise<boolean> {
  return db.transaction('rw', db.habitLogs, async () => {
    const existing = await db.habitLogs
      .where('[habitId+date]')
      .equals([habitId, date])
      .first();

    if (existing) {
      const nextCompleted = !existing.completed;
      if (!nextCompleted) {
        await db.habitLogs.delete(existing.id);
        return false;
      }
      await db.habitLogs.update(existing.id, { completed: true });
      return true;
    }

    const record: HabitLog = {
      id: generateId(),
      habitId,
      date,
      completed: true,
      createdAt: new Date().toISOString(),
    };
    await db.habitLogs.add(record);
    return true;
  });
}

export async function createGoal(input: GoalInput): Promise<Goal> {
  const validated = goalInputSchema.parse(input);
  const now = new Date().toISOString();
  const nextPinned = validated.pinned ?? false;
  const record: Goal = {
    id: generateId(),
    title: validated.title,
    description: validated.description,
    category: validated.category,
    targetDate: validated.targetDate || undefined,
    progress: validated.status === 'completed' ? 100 : Math.round(validated.progress),
    status: validated.status,
    pinned: nextPinned,
    pinnedAt: nextPinned ? validated.pinnedAt ?? now : undefined,
    createdAt: now,
    updatedAt: now,
  };
  await db.goals.add(record);
  return record;
}

export async function updateGoal(id: string, input: GoalInput): Promise<Goal> {
  const validated = goalInputSchema.parse(input);
  return db.transaction('rw', db.goals, async () => {
    const existing = await db.goals.get(id);
    if (!existing) throw new Error('Goal not found');
    const now = new Date().toISOString();
    const nextPinned = validated.pinned ?? existing.pinned ?? false;
    const updated: Goal = {
      ...existing,
      title: validated.title,
      description: validated.description,
      category: validated.category,
      targetDate: validated.targetDate || undefined,
      progress: validated.status === 'completed' ? 100 : Math.round(validated.progress),
      status: validated.status,
      pinned: nextPinned,
      pinnedAt: nextPinned ? validated.pinnedAt ?? existing.pinnedAt ?? now : undefined,
      updatedAt: now,
    };
    await db.goals.put(updated);
    return updated;
  });
}

export async function toggleGoalPin(id: string): Promise<boolean> {
  return db.transaction('rw', db.goals, async () => {
    const goal = await db.goals.get(id);
    if (!goal) return false;
    const nextPinned = !goal.pinned;
    const now = new Date().toISOString();
    await db.goals.update(id, {
      pinned: nextPinned,
      pinnedAt: nextPinned ? now : undefined,
      updatedAt: now,
    });
    return nextPinned;
  });
}

export async function deleteGoal(id: string): Promise<void> {
  await db.transaction('rw', [db.goals, db.projects], async () => {
    await db.goals.delete(id);
    const linkedProjects = await db.projects.where('goalId').equals(id).toArray();
    for (const proj of linkedProjects) {
      await db.projects.update(proj.id, { goalId: undefined });
    }
  });
}

function computeProjectProgress(
  milestones: Project['milestones'],
  fallbackProgress: number,
  status: Project['status']
): number {
  if (status === 'completed') return 100;
  if (milestones.length > 0) {
    const done = milestones.filter((m) => m.completed).length;
    return Math.round((done / milestones.length) * 100);
  }
  return Math.round(fallbackProgress);
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const validated = projectInputSchema.parse(input);
  const now = new Date().toISOString();
  const rawMilestones = validated.milestones ?? [];
  const milestones =
    validated.status === 'completed'
      ? rawMilestones.map((m) => ({ ...m, completed: true }))
      : rawMilestones;
  const nextPinned = validated.pinned ?? false;
  const record: Project = {
    id: generateId(),
    title: validated.title,
    description: validated.description,
    goalId: validated.goalId || undefined,
    status: validated.status,
    targetDate: validated.targetDate || undefined,
    milestones,
    progress: computeProjectProgress(milestones, validated.progress, validated.status),
    pinned: nextPinned,
    pinnedAt: nextPinned ? validated.pinnedAt ?? now : undefined,
    createdAt: now,
    updatedAt: now,
  };
  await db.projects.add(record);
  return record;
}

export async function updateProject(id: string, input: ProjectInput): Promise<Project> {
  const validated = projectInputSchema.parse(input);
  return db.transaction('rw', db.projects, async () => {
    const existing = await db.projects.get(id);
    if (!existing) throw new Error('Project not found');
    const now = new Date().toISOString();
    const rawMilestones = validated.milestones ?? existing.milestones;
    const milestones =
      validated.status === 'completed'
        ? rawMilestones.map((m) => ({ ...m, completed: true }))
        : rawMilestones;
    const nextPinned = validated.pinned ?? existing.pinned ?? false;
    const updated: Project = {
      ...existing,
      title: validated.title,
      description: validated.description,
      goalId: validated.goalId || undefined,
      status: validated.status,
      targetDate: validated.targetDate || undefined,
      milestones,
      progress: computeProjectProgress(milestones, validated.progress, validated.status),
      pinned: nextPinned,
      pinnedAt: nextPinned ? validated.pinnedAt ?? existing.pinnedAt ?? now : undefined,
      updatedAt: now,
    };
    await db.projects.put(updated);
    return updated;
  });
}

export async function toggleProjectPin(id: string): Promise<boolean> {
  return db.transaction('rw', db.projects, async () => {
    const project = await db.projects.get(id);
    if (!project) return false;
    const nextPinned = !project.pinned;
    const now = new Date().toISOString();
    await db.projects.update(id, {
      pinned: nextPinned,
      pinnedAt: nextPinned ? now : undefined,
      updatedAt: now,
    });
    return nextPinned;
  });
}

export async function toggleProjectMilestone(
  projectId: string,
  milestoneId: string
): Promise<void> {
  await db.transaction('rw', db.projects, async () => {
    const project = await db.projects.get(projectId);
    if (!project) return;
    const milestones = project.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const allDone = milestones.length > 0 && milestones.every((m) => m.completed);
    const nextStatus = allDone
      ? 'completed'
      : project.status === 'completed'
        ? 'active'
        : project.status;
    await db.projects.update(projectId, {
      milestones,
      status: nextStatus,
      progress: computeProjectProgress(milestones, project.progress, nextStatus),
      updatedAt: new Date().toISOString(),
    });
  });
}

export async function deleteProject(id: string): Promise<void> {
  await db.projects.delete(id);
}

export async function clearAllUserData(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.events,
      db.tasks,
      db.subjects,
      db.studySessions,
      db.habits,
      db.habitLogs,
      db.transactions,
      db.recurringTransactions,
      db.budgets,
      db.savingsGoals,
      db.savingEntries,
      db.journalEntries,
      db.goals,
      db.projects,
      db.reminders,
    ],
    async () => {
      await Promise.all([
        db.events.clear(),
        db.tasks.clear(),
        db.subjects.clear(),
        db.studySessions.clear(),
        db.habits.clear(),
        db.habitLogs.clear(),
        db.transactions.clear(),
        db.recurringTransactions.clear(),
        db.budgets.clear(),
        db.savingsGoals.clear(),
        db.savingEntries.clear(),
        db.journalEntries.clear(),
        db.goals.clear(),
        db.projects.clear(),
        db.reminders.clear(),
      ]);
    }
  );
}

export async function getWorkspaceDataState(): Promise<{
  totalRecords: number;
  hasDemoData: boolean;
}> {
  const tables = [
    db.events,
    db.tasks,
    db.subjects,
    db.studySessions,
    db.habits,
    db.habitLogs,
    db.transactions,
    db.recurringTransactions,
    db.budgets,
    db.savingsGoals,
    db.savingEntries,
    db.journalEntries,
    db.goals,
    db.projects,
    db.reminders,
  ];
  const [counts, demoCounts] = await Promise.all([
    Promise.all(tables.map((tbl) => tbl.count())),
    Promise.all(tables.map((tbl) => tbl.where('id').startsWith(DEMO_ID_PREFIX).count())),
  ]);
  const totalRecords = counts.reduce((sum, n) => sum + n, 0);
  const hasDemoData = demoCounts.some((n) => n > 0);
  return { totalRecords, hasDemoData };
}

export async function loadDemoData(settings?: AppSettings): Promise<boolean> {
  const resolvedSettings =
    settings ?? (await db.settings.get('app-settings')) ?? DEFAULT_SETTINGS;

  return db.transaction(
    'rw',
    [
      db.events,
      db.tasks,
      db.subjects,
      db.studySessions,
      db.habits,
      db.habitLogs,
      db.transactions,
      db.recurringTransactions,
      db.budgets,
      db.savingsGoals,
      db.savingEntries,
      db.journalEntries,
      db.goals,
      db.projects,
      db.reminders,
    ],
    async () => {
      const counts = await Promise.all([
        db.events.count(),
        db.tasks.count(),
        db.subjects.count(),
        db.studySessions.count(),
        db.habits.count(),
        db.habitLogs.count(),
        db.transactions.count(),
        db.recurringTransactions.count(),
        db.budgets.count(),
        db.savingsGoals.count(),
        db.savingEntries.count(),
        db.journalEntries.count(),
        db.goals.count(),
        db.projects.count(),
        db.reminders.count(),
      ]);
      const totalRecords = counts.reduce((sum, n) => sum + n, 0);
      if (totalRecords > 0) {
        return false;
      }

      const demo = buildDemoDataset(resolvedSettings);
      await Promise.all([
        db.events.bulkPut(demo.events),
        db.tasks.bulkPut(demo.tasks),
        db.subjects.bulkPut(demo.subjects),
        db.studySessions.bulkPut(demo.studySessions),
        db.habits.bulkPut(demo.habits),
        db.habitLogs.bulkPut(demo.habitLogs),
        db.transactions.bulkPut(demo.transactions),
        db.recurringTransactions.bulkPut(demo.recurringTransactions),
        db.budgets.bulkPut(demo.budgets),
        db.savingsGoals.bulkPut(demo.savingsGoals),
        db.savingEntries.bulkPut(demo.savingEntries),
        db.journalEntries.bulkPut(demo.journalEntries),
        db.goals.bulkPut(demo.goals),
        db.projects.bulkPut(demo.projects),
        db.reminders.bulkPut(demo.reminders),
      ]);
      return true;
    }
  );
}

export async function clearDemoData(): Promise<void> {
  const tables = [
    db.events,
    db.tasks,
    db.subjects,
    db.studySessions,
    db.habits,
    db.habitLogs,
    db.transactions,
    db.recurringTransactions,
    db.budgets,
    db.savingsGoals,
    db.savingEntries,
    db.journalEntries,
    db.goals,
    db.projects,
    db.reminders,
  ];
  await db.transaction('rw', tables, async () => {
    await Promise.all(
      tables.map((tbl) => tbl.where('id').startsWith(DEMO_ID_PREFIX).delete())
    );
    await Promise.all([
      db.habitLogs.filter((l) => l.habitId.startsWith(DEMO_ID_PREFIX)).delete(),
      db.studySessions.filter((s) => s.subjectId.startsWith(DEMO_ID_PREFIX)).delete(),
      db.savingEntries.filter((e) => e.goalId.startsWith(DEMO_ID_PREFIX)).delete(),
      db.transactions
        .filter((tx) => Boolean(tx.recurringRuleId?.startsWith(DEMO_ID_PREFIX)))
        .delete(),
      db.tasks
        .filter((t) => Boolean(t.linkedEventId?.startsWith(DEMO_ID_PREFIX)))
        .modify({ linkedEventId: undefined }),
      db.projects
        .filter((p) => Boolean(p.goalId?.startsWith(DEMO_ID_PREFIX)))
        .modify({ goalId: undefined }),
    ]);
  });
}

export async function exportAllData(): Promise<BackupPayload> {
  const [
    events,
    tasks,
    subjects,
    studySessions,
    habits,
    habitLogs,
    transactions,
    recurringTransactions,
    budgets,
    savingsGoals,
    savingEntries,
    journalEntries,
    goals,
    projects,
    reminders,
    settings,
  ] = await Promise.all([
    db.events.toArray(),
    db.tasks.toArray(),
    db.subjects.toArray(),
    db.studySessions.toArray(),
    db.habits.toArray(),
    db.habitLogs.toArray(),
    db.transactions.toArray(),
    db.recurringTransactions.toArray(),
    db.budgets.toArray(),
    db.savingsGoals.toArray(),
    db.savingEntries.toArray(),
    db.journalEntries.toArray(),
    db.goals.toArray(),
    db.projects.toArray(),
    db.reminders.toArray(),
    db.settings.get('app-settings'),
  ]);

  return {
    format: 'mylife-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      events,
      tasks,
      subjects,
      studySessions,
      habits,
      habitLogs,
      transactions,
      recurringTransactions,
      budgets,
      savingsGoals,
      savingEntries,
      journalEntries,
      goals,
      projects,
      reminders,
      settings: settings ?? null,
    },
  };
}

export async function restoreBackupData(
  rawPayload: BackupPayload,
  mode: 'replace' | 'merge' = 'replace'
): Promise<void> {
  const validated = backupPayloadSchema.parse(rawPayload);
  const d = validated.data;
  const reminders = d.reminders ?? [];
  const recurringTransactions = d.recurringTransactions ?? [];
  const savingsGoals = d.savingsGoals ?? [];
  const savingEntries = d.savingEntries ?? [];

  await db.transaction(
    'rw',
    [
      db.events,
      db.tasks,
      db.subjects,
      db.studySessions,
      db.habits,
      db.habitLogs,
      db.transactions,
      db.recurringTransactions,
      db.budgets,
      db.savingsGoals,
      db.savingEntries,
      db.journalEntries,
      db.goals,
      db.projects,
      db.reminders,
      db.settings,
    ],
    async () => {
      if (mode === 'replace') {
        await Promise.all([
          db.events.clear(),
          db.tasks.clear(),
          db.subjects.clear(),
          db.studySessions.clear(),
          db.habits.clear(),
          db.habitLogs.clear(),
          db.transactions.clear(),
          db.recurringTransactions.clear(),
          db.budgets.clear(),
          db.savingsGoals.clear(),
          db.savingEntries.clear(),
          db.journalEntries.clear(),
          db.goals.clear(),
          db.projects.clear(),
          db.reminders.clear(),
        ]);
      }

      const mergedBudgetsMap = new Map<string, Budget>();
      for (const b of d.budgets) {
        mergedBudgetsMap.set(`${b.month}::${b.category.toLowerCase()}`, b);
      }
      const budgetsToPut = Array.from(mergedBudgetsMap.values());

      if (mode === 'merge' && budgetsToPut.length > 0) {
        const existingBudgets = await db.budgets.toArray();
        const duplicateIdsToDelete = existingBudgets
          .filter((existing) => {
            const incoming = mergedBudgetsMap.get(
              `${existing.month}::${existing.category.toLowerCase()}`
            );
            return incoming && incoming.id !== existing.id;
          })
          .map((b) => b.id);
        if (duplicateIdsToDelete.length > 0) {
          await db.budgets.bulkDelete(duplicateIdsToDelete);
        }
      }

      await Promise.all([
        d.events.length ? db.events.bulkPut(d.events) : Promise.resolve(),
        d.tasks.length ? db.tasks.bulkPut(d.tasks) : Promise.resolve(),
        d.subjects.length ? db.subjects.bulkPut(d.subjects) : Promise.resolve(),
        d.studySessions.length ? db.studySessions.bulkPut(d.studySessions) : Promise.resolve(),
        d.habits.length ? db.habits.bulkPut(d.habits) : Promise.resolve(),
        d.habitLogs.length ? db.habitLogs.bulkPut(d.habitLogs) : Promise.resolve(),
        d.transactions.length ? db.transactions.bulkPut(d.transactions) : Promise.resolve(),
        recurringTransactions.length
          ? db.recurringTransactions.bulkPut(recurringTransactions)
          : Promise.resolve(),
        budgetsToPut.length ? db.budgets.bulkPut(budgetsToPut) : Promise.resolve(),
        savingsGoals.length ? db.savingsGoals.bulkPut(savingsGoals) : Promise.resolve(),
        savingEntries.length ? db.savingEntries.bulkPut(savingEntries) : Promise.resolve(),
        d.journalEntries.length ? db.journalEntries.bulkPut(d.journalEntries) : Promise.resolve(),
        d.goals.length ? db.goals.bulkPut(d.goals) : Promise.resolve(),
        d.projects.length ? db.projects.bulkPut(d.projects) : Promise.resolve(),
        reminders.length ? db.reminders.bulkPut(reminders) : Promise.resolve(),
        d.settings ? db.settings.put(d.settings) : Promise.resolve(),
      ]);
    }
  );
}
