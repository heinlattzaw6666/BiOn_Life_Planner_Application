import type { CustomCategoriesConfig, CustomCategoryScope } from '@/src/types/models';

export const DEFAULT_EVENT_CATEGORIES = [
  'School',
  'Part-time Work',
  'Study',
  'Personal',
  'Important Deadline',
] as const;

export const DEFAULT_TASK_CATEGORIES = [
  'Personal',
  'School',
  'Study',
  'Part-time Work',
  'Errands',
] as const;

export const DEFAULT_EXPENSE_CATEGORIES = [
  'Food',
  'Transportation',
  'Rent',
  'Education',
  'Shopping',
  'Entertainment',
  'Other',
] as const;

export const DEFAULT_INCOME_CATEGORIES = [
  'Part-time',
  'Salary',
  'Other',
] as const;

export const DEFAULT_HABIT_CATEGORIES = [
  'Health',
  'Study',
  'Productivity',
  'Mindfulness',
  'Personal',
] as const;

export const DEFAULT_GOAL_CATEGORIES = [
  'Career',
  'Education',
  'Finance',
  'Health',
  'Personal',
] as const;

export const DEFAULT_CATEGORIES_BY_SCOPE: Record<CustomCategoryScope, readonly string[]> = {
  event: DEFAULT_EVENT_CATEGORIES,
  task: DEFAULT_TASK_CATEGORIES,
  expense: DEFAULT_EXPENSE_CATEGORIES,
  income: DEFAULT_INCOME_CATEGORIES,
  habit: DEFAULT_HABIT_CATEGORIES,
  goal: DEFAULT_GOAL_CATEGORIES,
};

export function getMergedCategories(
  scope: CustomCategoryScope,
  customCategories?: CustomCategoriesConfig,
  extraValues: string[] = []
): string[] {
  const defaults = DEFAULT_CATEGORIES_BY_SCOPE[scope];
  const savedCustom = customCategories?.[scope] ?? [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of [...defaults, ...savedCustom, ...extraValues]) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }

  return result;
}
