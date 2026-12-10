import { getAddDaysDateString } from '@/src/lib/utils';
import type {
  AppLanguage,
  CalendarEvent,
  CustomReminder,
  DateFormatMode,
  FirstDayOfWeek,
  TaskItem,
} from '@/src/types/models';

export interface ExpandedCalendarEvent {
  event: CalendarEvent;
  occurrenceDate: string; // YYYY-MM-DD
}

function parseUtcDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatUtcDate(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

export function getMonthGridDates(
  year: number,
  monthZeroBased: number,
  firstDayOfWeek: FirstDayOfWeek
): string[] {
  const firstOfMonth = new Date(Date.UTC(year, monthZeroBased, 1));
  const dayOfWeek = firstOfMonth.getUTCDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  const startOffset =
    firstDayOfWeek === 'monday' ? (dayOfWeek === 0 ? 6 : dayOfWeek - 1) : dayOfWeek;

  const gridStart = new Date(Date.UTC(year, monthZeroBased, 1 - startOffset));
  const lastOfMonth = new Date(Date.UTC(year, monthZeroBased + 1, 0));
  const daysInMonth = lastOfMonth.getUTCDate();
  const totalCells = startOffset + daysInMonth <= 35 ? 35 : 42;

  const cells: string[] = [];
  for (let i = 0; i < totalCells; i++) {
    const dt = new Date(gridStart.getTime());
    dt.setUTCDate(gridStart.getUTCDate() + i);
    cells.push(formatUtcDate(dt));
  }
  return cells;
}

export function getWeekDates(anchorDate: string, firstDayOfWeek: FirstDayOfWeek): string[] {
  const dt = parseUtcDate(anchorDate);
  const dow = dt.getUTCDay();
  const offset = firstDayOfWeek === 'monday' ? (dow === 0 ? 6 : dow - 1) : dow;
  const start = getAddDaysDateString(anchorDate, -offset);
  return Array.from({ length: 7 }, (_, i) => getAddDaysDateString(start, i));
}

export function getWeekdayHeaders(
  firstDayOfWeek: FirstDayOfWeek,
  dateFormat: DateFormatMode,
  language?: AppLanguage
): string[] {
  if (language === 'ja' || (!language && dateFormat === 'ja-JP')) {
    return firstDayOfWeek === 'monday'
      ? ['月', '火', '水', '木', '金', '土', '日']
      : ['日', '月', '火', '水', '木', '金', '土'];
  }
  if (language === 'my') {
    return firstDayOfWeek === 'monday'
      ? ['လာ', 'ဂါ', 'ဟူး', 'တေး', 'ကြာ', 'နေ', 'နွေ']
      : ['နွေ', 'လာ', 'ဂါ', 'ဟူး', 'တေး', 'ကြာ', 'နေ'];
  }
  if (!language && dateFormat === 'ko-KR') {
    return firstDayOfWeek === 'monday'
      ? ['월', '화', '수', '목', '금', '토', '일']
      : ['일', '월', '화', '수', '목', '금', '토'];
  }
  if (!language && dateFormat === 'th-TH') {
    return firstDayOfWeek === 'monday'
      ? ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.']
      : ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  }
  return firstDayOfWeek === 'monday'
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
}

export function formatMonthTitle(
  year: number,
  monthZeroBased: number,
  dateFormat: DateFormatMode,
  language?: AppLanguage
): string {
  const dt = new Date(Date.UTC(year, monthZeroBased, 15));
  if (language === 'ja') {
    return new Intl.DateTimeFormat('ja-JP', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'long',
    }).format(dt);
  }
  if (language === 'my') {
    return new Intl.DateTimeFormat('my-MM', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'long',
    }).format(dt);
  }
  if (!language && (dateFormat === 'ja-JP' || dateFormat === 'ko-KR' || dateFormat === 'th-TH')) {
    return new Intl.DateTimeFormat(dateFormat, {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'long',
    }).format(dt);
  }
  if (dateFormat === 'iso') {
    return `${year}-${String(monthZeroBased + 1).padStart(2, '0')}`;
  }
  if (dateFormat === 'dd/MM/yyyy' || dateFormat === 'en-GB') {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'UTC',
      month: 'long',
      year: 'numeric',
    }).format(dt);
  }
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function expandEventsForRange(
  events: CalendarEvent[],
  rangeStart: string,
  rangeEnd: string
): Map<string, ExpandedCalendarEvent[]> {
  const map = new Map<string, ExpandedCalendarEvent[]>();

  const pushOccurrence = (dateStr: string, event: CalendarEvent) => {
    if (dateStr < rangeStart || dateStr > rangeEnd) return;
    const list = map.get(dateStr) ?? [];
    list.push({ event, occurrenceDate: dateStr });
    map.set(dateStr, list);
  };

  for (const ev of events) {
    if (ev.recurrence === 'none') {
      // Single-day or multi-day span
      const effectiveStart = ev.startDate > rangeStart ? ev.startDate : rangeStart;
      const effectiveEnd = ev.endDate < rangeEnd ? ev.endDate : rangeEnd;
      if (effectiveStart <= effectiveEnd) {
        let cursor = effectiveStart;
        let guard = 0;
        while (cursor <= effectiveEnd && guard < 180) {
          pushOccurrence(cursor, ev);
          cursor = getAddDaysDateString(cursor, 1);
          guard++;
        }
      }
      continue;
    }

    // Recurring events (daily, weekly, monthly)
    const origin = parseUtcDate(ev.startDate);
    const rangeStartDt = parseUtcDate(rangeStart);
    const rangeEndDt = parseUtcDate(rangeEnd);

    if (ev.recurrence === 'daily') {
      let cursor = ev.startDate > rangeStart ? ev.startDate : rangeStart;
      let guard = 0;
      while (cursor <= rangeEnd && guard < 90) {
        pushOccurrence(cursor, ev);
        cursor = getAddDaysDateString(cursor, 1);
        guard++;
      }
    } else if (ev.recurrence === 'weekly') {
      const targetDow = origin.getUTCDay();
      let cursor = ev.startDate > rangeStart ? ev.startDate : rangeStart;
      let guard = 0;
      while (cursor <= rangeEnd && guard < 90) {
        if (parseUtcDate(cursor).getUTCDay() === targetDow && cursor >= ev.startDate) {
          pushOccurrence(cursor, ev);
        }
        cursor = getAddDaysDateString(cursor, 1);
        guard++;
      }
    } else if (ev.recurrence === 'monthly') {
      const targetDay = origin.getUTCDate();
      const startYear = rangeStartDt.getUTCFullYear();
      const endYear = rangeEndDt.getUTCFullYear();
      for (let y = startYear; y <= endYear; y++) {
        for (let m = 0; m < 12; m++) {
          const daysInM = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
          const day = Math.min(targetDay, daysInM);
          const candidate = formatUtcDate(new Date(Date.UTC(y, m, day)));
          if (candidate >= ev.startDate && candidate >= rangeStart && candidate <= rangeEnd) {
            pushOccurrence(candidate, ev);
          }
        }
      }
    }
  }

  for (const [dateStr, items] of map.entries()) {
    items.sort((a, b) => {
      if (a.event.isAllDay && !b.event.isAllDay) return -1;
      if (!a.event.isAllDay && b.event.isAllDay) return 1;
      return (a.event.startTime ?? '').localeCompare(b.event.startTime ?? '');
    });
    map.set(dateStr, items);
  }

  return map;
}

export function groupTasksByDate(
  tasks: TaskItem[],
  todayDate: string
): Map<string, TaskItem[]> {
  const map = new Map<string, TaskItem[]>();
  const priorityRank = { urgent: 0, high: 1, medium: 2, low: 3 };

  for (const task of tasks) {
    const displayDate = task.dueDate || (task.status === 'today' ? todayDate : undefined);
    if (!displayDate) continue;
    const list = map.get(displayDate) ?? [];
    list.push(task);
    map.set(displayDate, list);
  }

  for (const [dateStr, list] of map.entries()) {
    list.sort((a, b) => {
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (a.status !== 'completed' && b.status === 'completed') return -1;
      return priorityRank[a.priority] - priorityRank[b.priority];
    });
    map.set(dateStr, list);
  }

  return map;
}

export function doesReminderMatchDate(
  reminder: Pick<CustomReminder, 'date' | 'recurrence'>,
  targetDate: string
): boolean {
  if (targetDate < reminder.date) return false;
  if (reminder.recurrence === 'none') {
    return targetDate === reminder.date;
  }
  if (reminder.recurrence === 'daily') {
    return true;
  }
  const origin = parseUtcDate(reminder.date);
  const target = parseUtcDate(targetDate);
  if (reminder.recurrence === 'weekly') {
    return origin.getUTCDay() === target.getUTCDay();
  }
  if (reminder.recurrence === 'monthly') {
    const originDay = origin.getUTCDate();
    const daysInTargetMonth = new Date(
      Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
    ).getUTCDate();
    return target.getUTCDate() === Math.min(originDay, daysInTargetMonth);
  }
  return false;
}
