import { getAddDaysDateString } from '@/src/lib/utils';
import type { Habit, HabitLog } from '@/src/types/models';

export function calculateHabitStreaks(
  logs: HabitLog[],
  habitId: string,
  today: string
): { currentStreak: number; bestStreak: number; last7DaysCount: number; last30DaysCount: number } {
  const completedDates = new Set(
    logs.filter((l) => l.habitId === habitId && l.completed).map((l) => l.date)
  );

  // Current streak: count backwards from today, or from yesterday if today isn't logged yet
  let currentStreak = 0;
  let cursor = completedDates.has(today) ? today : getAddDaysDateString(today, -1);
  let guard = 0;
  while (completedDates.has(cursor) && guard < 1000) {
    currentStreak++;
    cursor = getAddDaysDateString(cursor, -1);
    guard++;
  }

  // Best streak across sorted unique dates
  const sortedDates = Array.from(completedDates).sort();
  let bestStreak = 0;
  let run = 0;
  let prevDate: string | null = null;
  for (const d of sortedDates) {
    if (prevDate && getAddDaysDateString(prevDate, 1) === d) {
      run++;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prevDate = d;
  }

  // 7-day & 30-day counts ending today
  let last7DaysCount = 0;
  for (let i = 0; i < 7; i++) {
    if (completedDates.has(getAddDaysDateString(today, -i))) {
      last7DaysCount++;
    }
  }

  let last30DaysCount = 0;
  for (let i = 0; i < 30; i++) {
    if (completedDates.has(getAddDaysDateString(today, -i))) {
      last30DaysCount++;
    }
  }

  return { currentStreak, bestStreak, last7DaysCount, last30DaysCount };
}

export function calculateHabitWindowProgress(
  logs: HabitLog[],
  habit: Pick<Habit, 'id' | 'targetFrequency'>,
  today: string,
  daysCount: number
): { completed: number; expected: number } {
  const completedDates = new Set(
    logs.filter((l) => l.habitId === habit.id && l.completed).map((l) => l.date)
  );

  let rawCompleted = 0;
  let weekdayCount = 0;
  for (let i = 0; i < daysCount; i++) {
    const dateStr = getAddDaysDateString(today, -i);
    if (completedDates.has(dateStr)) {
      rawCompleted++;
    }
    const [y, m, d] = dateStr.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (dow >= 1 && dow <= 5) {
      weekdayCount++;
    }
  }

  if (habit.targetFrequency === 'weekly') {
    const expected = Math.max(1, Math.round(daysCount / 7));
    return { completed: Math.min(rawCompleted, expected), expected };
  }

  if (habit.targetFrequency === 'weekdays') {
    const expected = Math.max(1, weekdayCount);
    return { completed: Math.min(rawCompleted, expected), expected };
  }

  return { completed: rawCompleted, expected: daysCount };
}
