export type ModuleId =
  | 'dashboard'
  | 'calendar'
  | 'tasks'
  | 'study'
  | 'finance'
  | 'habits'
  | 'journal'
  | 'goals'
  | 'analytics'
  | 'settings';

export type BuiltInEventCategory =
  | 'School'
  | 'Part-time Work'
  | 'Study'
  | 'Personal'
  | 'Important Deadline';

export type EventCategory = string;

export type RecurrencePattern = 'none' | 'daily' | 'weekly' | 'monthly';

export interface CalendarEvent {
  id: string;
  title: string;
  category: EventCategory;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  isAllDay: boolean;
  recurrence: RecurrencePattern;
  reminderMinutes: number | null;
  color: string;
  notes?: string;
  reminderMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomReminder {
  id: string;
  title: string;
  message: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  recurrence: RecurrencePattern;
  soundEnabled: boolean;
  enabled: boolean;
  completed: boolean;
  lastTriggeredDate?: string; // YYYY-MM-DD
  snoozedUntilMs?: number | null;
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'inbox' | 'today' | 'upcoming' | 'completed';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: string;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  linkedEventId?: string;
  subtasks: Subtask[];
  pinned?: boolean;
  pinnedAt?: string;
  previousStatus?: Exclude<TaskStatus, 'completed'>;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  targetHours: number;
  archived: boolean;
  createdAt: string;
}

export interface StudySession {
  id: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  mode: 'timer' | 'pomodoro' | 'manual';
  notes?: string;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  category: string;
  targetFrequency: 'daily' | 'weekdays' | 'weekly';
  color: string;
  archived: boolean;
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  createdAt: string;
}

export type TransactionType = 'income' | 'expense';

export type BuiltInExpenseCategory =
  | 'Food'
  | 'Transportation'
  | 'Rent'
  | 'Education'
  | 'Shopping'
  | 'Entertainment'
  | 'Salary'
  | 'Part-time'
  | 'Other';

export type ExpenseCategory = string;

export type RecurringTransactionFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  description: string;
  recurringRuleId?: string;
  createdAt: string;
}

export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: ExpenseCategory;
  description: string;
  frequency: RecurringTransactionFrequency;
  startDate: string; // YYYY-MM-DD (also preserves day-of-month anchor)
  nextDueDate: string; // YYYY-MM-DD
  lastGeneratedDate?: string; // YYYY-MM-DD
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  month: string; // YYYY-MM
  category: ExpenseCategory;
  limitAmount: number;
  createdAt: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount?: number;
  color: string;
  notes?: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SavingEntryType = 'deposit' | 'withdraw';

export interface SavingEntry {
  id: string;
  goalId: string;
  type: SavingEntryType;
  amount: number;
  date: string; // YYYY-MM-DD
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  learned: string;
  improve: string;
  mood: 'great' | 'good' | 'neutral' | 'tired' | 'stressed';
  pinned?: boolean;
  pinnedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: string;
  targetDate?: string; // YYYY-MM-DD
  progress: number; // 0 - 100
  status: 'active' | 'completed' | 'paused';
  pinned?: boolean;
  pinnedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  goalId?: string;
  status: 'planning' | 'active' | 'on_hold' | 'completed';
  targetDate?: string; // YYYY-MM-DD
  progress: number; // 0 - 100
  milestones: Milestone[];
  pinned?: boolean;
  pinnedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type CustomCategoryScope =
  | 'event'
  | 'task'
  | 'expense'
  | 'income'
  | 'habit'
  | 'goal';

export type CustomCategoriesConfig = Partial<Record<CustomCategoryScope, string[]>>;

export type AppLanguage = 'en' | 'my' | 'ja';
export type HolidayCountry = 'en' | 'ja' | 'my';
export type ThemeMode = 'dark' | 'light' | 'system';
export type DateFormatMode =
  | 'ja-JP'
  | 'iso'
  | 'en-US'
  | 'dd/MM/yyyy'
  | 'en-GB'
  | 'ko-KR'
  | 'th-TH';
export type FirstDayOfWeek = 'monday' | 'sunday';
export type CurrencyCode = 'JPY' | 'MMK' | 'KRW' | 'THB' | 'USD' | 'EUR';

export interface AppSettings {
  id: 'app-settings';
  theme: ThemeMode;
  language: AppLanguage;
  dateFormat: DateFormatMode;
  firstDayOfWeek: FirstDayOfWeek;
  currency: CurrencyCode;
  timezone: string;
  notificationsEnabled: boolean;
  holidayCalendars?: HolidayCountry[];
  customCategories?: CustomCategoriesConfig;
  mobileNavTabs?: ModuleId[];
  createdAt: string;
  updatedAt: string;
}
