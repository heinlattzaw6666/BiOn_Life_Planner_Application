import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckSquare,
  Flame,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Settings,
  Target,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { ModuleId } from '@/src/types/models';

export interface NavItem {
  id: ModuleId;
  label: string;
  mobileLabel?: string;
  icon: LucideIcon;
  phase: number;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    mobileLabel: 'Home',
    icon: LayoutDashboard,
    phase: 1,
    description: 'Daily schedule, priorities, and life overview',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: Calendar,
    phase: 2,
    description: 'School, part-time work, study blocks, and deadlines',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: CheckSquare,
    phase: 2,
    description: 'Inbox, today, upcoming, and prioritized to-do lists',
  },
  {
    id: 'study',
    label: 'Study',
    icon: GraduationCap,
    phase: 3,
    description: 'Subjects, Pomodoro timer, and study session history',
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: Wallet,
    phase: 4,
    description: 'Income, expenses, budgets, and savings goals',
  },
  {
    id: 'habits',
    label: 'Habits',
    icon: Flame,
    phase: 3,
    description: 'Daily habit check-ins, streaks, and consistency',
  },
  {
    id: 'journal',
    label: 'Journal',
    icon: NotebookPen,
    phase: 4,
    description: 'Daily notes, lessons learned, and reflections',
  },
  {
    id: 'goals',
    label: 'Goals & Projects',
    icon: Target,
    phase: 5,
    description: 'Long-term milestones, projects, and progress tracking',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    mobileLabel: 'Progress',
    icon: BarChart3,
    phase: 5,
    description: 'Weekly and monthly productivity and financial insights',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    phase: 1,
    description: 'Theme, timezone, date format, and local preferences',
  },
];

export const DEFAULT_MOBILE_NAV_TABS: ModuleId[] = [
  'dashboard',
  'calendar',
  'tasks',
  'analytics',
];

export const NAV_ITEM_MAP: Record<ModuleId, NavItem> = NAV_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ModuleId, NavItem>
);

export function resolveMobileNavTabs(tabs?: ModuleId[]): ModuleId[] {
  const validIds = new Set<ModuleId>(NAV_ITEMS.map((item) => item.id));
  const resolved: ModuleId[] = [];

  if (Array.isArray(tabs)) {
    for (const id of tabs) {
      if (validIds.has(id) && !resolved.includes(id)) {
        resolved.push(id);
        if (resolved.length === 4) break;
      }
    }
  }

  for (const fallbackId of DEFAULT_MOBILE_NAV_TABS) {
    if (resolved.length === 4) break;
    if (!resolved.includes(fallbackId)) {
      resolved.push(fallbackId);
    }
  }

  for (const item of NAV_ITEMS) {
    if (resolved.length === 4) break;
    if (!resolved.includes(item.id)) {
      resolved.push(item.id);
    }
  }

  return resolved;
}

export function getMoreDrawerModules(primaryTabs: ModuleId[]): NavItem[] {
  const pinnedSet = new Set(primaryTabs);
  return NAV_ITEMS.filter((item) => !pinnedSet.has(item.id));
}

export const MORE_DRAWER_MODULES: NavItem[] = getMoreDrawerModules(DEFAULT_MOBILE_NAV_TABS);

export const STUDY_ICON = BookOpen;
