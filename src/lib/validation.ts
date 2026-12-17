import { z } from 'zod';

export const eventInputSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(120, 'Title is too long'),
    category: z.string().trim().min(1, 'Category is required').max(50, 'Category is too long'),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid start date'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid end date'),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    isAllDay: z.boolean(),
    recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']),
    reminderMinutes: z.number().int().min(0).max(10080).nullable(),
    color: z.string().min(4).max(20),
    notes: z.string().max(1000).optional(),
    reminderMessage: z.string().max(500).optional(),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  })
  .refine(
    (data) => {
      if (data.isAllDay || data.endDate !== data.startDate) return true;
      if (!data.startTime || !data.endTime) return true;
      return data.endTime >= data.startTime;
    },
    {
      message: 'End time must be on or after start time',
      path: ['endTime'],
    }
  );

export const reminderInputSchema = z.object({
  title: z.string().trim().min(1, 'Reminder title is required').max(120, 'Title is too long'),
  message: z.string().trim().min(1, 'Custom message is required').max(500, 'Message is too long'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time'),
  recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']),
  soundEnabled: z.boolean(),
  enabled: z.boolean(),
});

export const subtaskSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(1).max(160),
  completed: z.boolean(),
});

export const taskInputSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required').max(160, 'Title is too long'),
  description: z.string().max(1000).optional(),
  status: z.enum(['inbox', 'today', 'upcoming', 'completed']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  category: z.string().trim().min(1, 'Category is required').max(50),
  dueDate: z.string().optional(),
  dueTime: z.string().optional(),
  linkedEventId: z.string().optional(),
  subtasks: z.array(subtaskSchema).optional(),
  pinned: z.boolean().optional(),
  pinnedAt: z.string().optional(),
});

export const transactionInputSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z
    .number({ error: 'Amount must be greater than 0' })
    .positive('Amount must be greater than 0')
    .max(100000000),
  category: z.string().trim().min(1, 'Category is required').max(50, 'Category is too long'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  description: z.string().trim().min(1, 'Description is required').max(140),
});

export const recurringTransactionInputSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z
    .number({ error: 'Amount must be greater than 0' })
    .positive('Amount must be greater than 0')
    .max(100000000),
  category: z.string().trim().min(1, 'Category is required').max(50, 'Category is too long'),
  description: z.string().trim().min(1, 'Description is required').max(140),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid start date'),
  enabled: z.boolean(),
});

const moduleIdSchema = z.enum([
  'dashboard',
  'calendar',
  'tasks',
  'study',
  'finance',
  'habits',
  'journal',
  'goals',
  'analytics',
  'settings',
]);

const customCategoriesSchema = z
  .object({
    event: z.array(z.string().trim().min(1).max(50)).max(50).optional(),
    task: z.array(z.string().trim().min(1).max(50)).max(50).optional(),
    expense: z.array(z.string().trim().min(1).max(50)).max(50).optional(),
    income: z.array(z.string().trim().min(1).max(50)).max(50).optional(),
    habit: z.array(z.string().trim().min(1).max(50)).max(50).optional(),
    goal: z.array(z.string().trim().min(1).max(50)).max(50).optional(),
  })
  .optional();

export const settingsPatchSchema = z.object({
  theme: z.enum(['dark', 'light', 'system']).optional(),
  language: z.enum(['en', 'my', 'ja']).optional(),
  dateFormat: z
    .enum(['ja-JP', 'iso', 'en-US', 'dd/MM/yyyy', 'en-GB', 'ko-KR', 'th-TH'])
    .optional(),
  firstDayOfWeek: z.enum(['monday', 'sunday']).optional(),
  currency: z.enum(['JPY', 'MMK', 'KRW', 'THB', 'USD', 'EUR']).optional(),
  timezone: z.string().min(1).max(60).optional(),
  notificationsEnabled: z.boolean().optional(),
  holidayCalendars: z.array(z.enum(['en', 'ja', 'my'])).max(3).optional(),
  customCategories: customCategoriesSchema,
  mobileNavTabs: z.array(moduleIdSchema).max(4).optional(),
});

export const journalEntryInputSchema = z.object({
  id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title is too long'),
  content: z.string().max(100000, 'Entry is too long'),
  learned: z.string().max(20000).optional().default(''),
  improve: z.string().max(20000).optional().default(''),
  mood: z.enum(['great', 'good', 'neutral', 'tired', 'stressed']),
  pinned: z.boolean().optional(),
  pinnedAt: z.string().optional(),
});

export const budgetInputSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, 'Invalid month format'),
  category: z.string().trim().min(1, 'Category is required').max(50, 'Category is too long'),
  limitAmount: z
    .number({ error: 'Budget limit must be greater than 0' })
    .positive('Budget limit must be greater than 0')
    .max(100000000),
});

export const savingsGoalInputSchema = z.object({
  name: z.string().trim().min(1, 'Savings goal name is required').max(80, 'Name is too long'),
  targetAmount: z
    .number({ error: 'Target amount must be greater than 0' })
    .positive('Target amount must be greater than 0')
    .max(1000000000)
    .optional(),
  initialAmount: z
    .number({ error: 'Initial amount must be 0 or greater' })
    .nonnegative()
    .max(1000000000)
    .optional(),
  color: z.string().min(4).max(20),
  notes: z.string().max(300).optional(),
});

export const savingEntryInputSchema = z.object({
  goalId: z.string().min(1, 'Please select a savings goal'),
  type: z.enum(['deposit', 'withdraw']),
  amount: z
    .number({ error: 'Amount must be greater than 0' })
    .positive('Amount must be greater than 0')
    .max(1000000000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  note: z.string().max(160).optional(),
});

export const subjectInputSchema = z.object({
  name: z.string().trim().min(1, 'Subject name is required').max(80, 'Name is too long'),
  color: z.string().min(4).max(20),
  targetHours: z.number().min(1, 'Target must be at least 1 hour').max(2000),
});

export const studySessionInputSchema = z.object({
  subjectId: z.string().min(1, 'Please select a subject'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'),
  durationMinutes: z.number().int().min(1, 'Duration must be at least 1 minute').max(1440),
  mode: z.enum(['timer', 'pomodoro', 'manual']),
  notes: z.string().max(1000).optional(),
});

export const habitInputSchema = z.object({
  name: z.string().trim().min(1, 'Habit name is required').max(100, 'Name is too long'),
  category: z.string().trim().min(1, 'Category is required').max(50),
  targetFrequency: z.enum(['daily', 'weekdays', 'weekly']),
  color: z.string().min(4).max(20),
});

export const milestoneSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(1).max(160),
  completed: z.boolean(),
});

export const goalInputSchema = z.object({
  title: z.string().trim().min(1, 'Goal title is required').max(140, 'Title is too long'),
  description: z.string().max(1000).optional(),
  category: z.string().trim().min(1, 'Category is required').max(50),
  targetDate: z.string().optional(),
  progress: z.number().min(0).max(100),
  status: z.enum(['active', 'completed', 'paused']),
  pinned: z.boolean().optional(),
  pinnedAt: z.string().optional(),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(1, 'Project title is required').max(140, 'Title is too long'),
  description: z.string().max(1000).optional(),
  goalId: z.string().optional(),
  status: z.enum(['planning', 'active', 'on_hold', 'completed']),
  targetDate: z.string().optional(),
  progress: z.number().min(0).max(100),
  milestones: z.array(milestoneSchema).optional(),
  pinned: z.boolean().optional(),
  pinnedAt: z.string().optional(),
});

export type EventInput = z.infer<typeof eventInputSchema>;
export type TaskInput = z.infer<typeof taskInputSchema>;
export type TransactionInput = z.infer<typeof transactionInputSchema>;
export type RecurringTransactionInput = z.infer<typeof recurringTransactionInputSchema>;
export type SettingsPatch = z.infer<typeof settingsPatchSchema>;
export type JournalEntryInput = z.infer<typeof journalEntryInputSchema>;
export type BudgetInput = z.infer<typeof budgetInputSchema>;
export type SavingsGoalInput = z.infer<typeof savingsGoalInputSchema>;
export type SavingEntryInput = z.infer<typeof savingEntryInputSchema>;
export type SubjectInput = z.infer<typeof subjectInputSchema>;
export type StudySessionInput = z.infer<typeof studySessionInputSchema>;
export type HabitInput = z.infer<typeof habitInputSchema>;
export type GoalInput = z.infer<typeof goalInputSchema>;
export type ProjectInput = z.infer<typeof projectInputSchema>;
export type ReminderInput = z.infer<typeof reminderInputSchema>;

const backupEventSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  category: z.string().min(1).max(50),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  isAllDay: z.boolean(),
  recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']),
  reminderMinutes: z.number().int().min(0).max(10080).nullable(),
  color: z.string().min(4).max(20),
  notes: z.string().max(1000).optional(),
  reminderMessage: z.string().max(500).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupReminderSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  message: z.string().min(1).max(500),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']),
  soundEnabled: z.boolean(),
  enabled: z.boolean(),
  completed: z.boolean(),
  lastTriggeredDate: z.string().optional(),
  snoozedUntilMs: z.number().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(160),
  description: z.string().max(1000).optional(),
  status: z.enum(['inbox', 'today', 'upcoming', 'completed']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  category: z.string().min(1).max(50),
  dueDate: z.string().optional(),
  dueTime: z.string().optional(),
  linkedEventId: z.string().optional(),
  subtasks: z.array(subtaskSchema),
  pinned: z.boolean().optional(),
  pinnedAt: z.string().optional(),
  previousStatus: z.enum(['inbox', 'today', 'upcoming']).optional(),
  completedAt: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupSubjectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  color: z.string().min(4).max(20),
  targetHours: z.number().min(1).max(2000),
  archived: z.boolean(),
  createdAt: z.string(),
});

const backupStudySessionSchema = z.object({
  id: z.string().min(1),
  subjectId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  durationMinutes: z.number().int().min(1).max(1440),
  mode: z.enum(['timer', 'pomodoro', 'manual']),
  notes: z.string().max(1000).optional(),
  createdAt: z.string(),
});

const backupHabitSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  category: z.string().min(1).max(50),
  targetFrequency: z.enum(['daily', 'weekdays', 'weekly']),
  color: z.string().min(4).max(20),
  archived: z.boolean(),
  createdAt: z.string(),
});

const backupHabitLogSchema = z.object({
  id: z.string().min(1),
  habitId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  completed: z.boolean(),
  createdAt: z.string(),
});

const backupTransactionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['income', 'expense']),
  amount: z.number().nonnegative().max(100000000),
  category: z.string().min(1).max(50),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  description: z.string().min(1).max(140),
  recurringRuleId: z.string().optional(),
  createdAt: z.string(),
});

const backupRecurringTransactionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['income', 'expense']),
  amount: z.number().positive().max(100000000),
  category: z.string().min(1).max(50),
  description: z.string().min(1).max(140),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  nextDueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lastGeneratedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  enabled: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupBudgetSchema = z.object({
  id: z.string().min(1),
  month: z.string().regex(/^\d{4}-\d{2}$/),
  category: z.string().min(1).max(50),
  limitAmount: z.number().positive().max(100000000),
  createdAt: z.string(),
});

const backupSavingsGoalSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  targetAmount: z.number().positive().max(1000000000).optional(),
  color: z.string().min(4).max(20),
  notes: z.string().max(300).optional(),
  archived: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupSavingEntrySchema = z.object({
  id: z.string().min(1),
  goalId: z.string().min(1),
  type: z.enum(['deposit', 'withdraw']),
  amount: z.number().positive().max(1000000000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().max(160).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupJournalEntrySchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().min(1).max(200),
  content: z.string().max(100000),
  learned: z.string().max(20000),
  improve: z.string().max(20000),
  mood: z.enum(['great', 'good', 'neutral', 'tired', 'stressed']),
  pinned: z.boolean().optional(),
  pinnedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupGoalSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(140),
  description: z.string().max(1000).optional(),
  category: z.string().min(1).max(50),
  targetDate: z.string().optional(),
  progress: z.number().min(0).max(100),
  status: z.enum(['active', 'completed', 'paused']),
  pinned: z.boolean().optional(),
  pinnedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(140),
  description: z.string().max(1000).optional(),
  goalId: z.string().optional(),
  status: z.enum(['planning', 'active', 'on_hold', 'completed']),
  targetDate: z.string().optional(),
  progress: z.number().min(0).max(100),
  milestones: z.array(milestoneSchema),
  pinned: z.boolean().optional(),
  pinnedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const backupSettingsSchema = z.object({
  id: z.literal('app-settings'),
  theme: z.enum(['dark', 'light', 'system']),
  language: z.enum(['en', 'my', 'ja']),
  dateFormat: z.enum(['ja-JP', 'iso', 'en-US', 'dd/MM/yyyy', 'en-GB', 'ko-KR', 'th-TH']),
  firstDayOfWeek: z.enum(['monday', 'sunday']),
  currency: z.enum(['JPY', 'MMK', 'KRW', 'THB', 'USD', 'EUR']),
  timezone: z.string().min(1).max(60),
  notificationsEnabled: z.boolean(),
  holidayCalendars: z.array(z.enum(['en', 'ja', 'my'])).max(3).optional(),
  customCategories: customCategoriesSchema,
  mobileNavTabs: z.array(moduleIdSchema).max(4).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const backupPayloadSchema = z.object({
  format: z.literal('mylife-backup'),
  version: z.literal(1),
  exportedAt: z.string(),
  data: z.object({
    events: z.array(backupEventSchema),
    tasks: z.array(backupTaskSchema),
    subjects: z.array(backupSubjectSchema),
    studySessions: z.array(backupStudySessionSchema),
    habits: z.array(backupHabitSchema),
    habitLogs: z.array(backupHabitLogSchema),
    transactions: z.array(backupTransactionSchema),
    recurringTransactions: z.array(backupRecurringTransactionSchema).optional().default([]),
    budgets: z.array(backupBudgetSchema),
    savingsGoals: z.array(backupSavingsGoalSchema).optional().default([]),
    savingEntries: z.array(backupSavingEntrySchema).optional().default([]),
    journalEntries: z.array(backupJournalEntrySchema),
    goals: z.array(backupGoalSchema),
    projects: z.array(backupProjectSchema),
    reminders: z.array(backupReminderSchema).optional().default([]),
    settings: backupSettingsSchema.nullable(),
  }),
});

export const encryptedBackupEnvelopeSchema = z.object({
  format: z.literal('mylife-encrypted-backup'),
  version: z.literal(1),
  kdf: z.literal('PBKDF2-SHA256'),
  iterations: z.number().int().min(100_000).max(1_000_000),
  cipher: z.literal('AES-GCM'),
  salt: z.string().min(16).max(200),
  iv: z.string().min(12).max(200),
  ciphertext: z.string().min(16),
  exportedAt: z.string(),
});

export type BackupPayload = z.infer<typeof backupPayloadSchema>;
export type EncryptedBackupEnvelope = z.infer<typeof encryptedBackupEnvelopeSchema>;
