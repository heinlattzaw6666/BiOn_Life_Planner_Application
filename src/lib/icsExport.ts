import type { CalendarEvent, CustomReminder } from '@/src/types/models';

function escapeIcsText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatUtcStamp(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

function formatLocalDateTime(dateStr: string, timeStr = '09:00'): string {
  const cleanDate = dateStr.replace(/-/g, '');
  const [hh = '09', mm = '00'] = timeStr.split(':');
  return `${cleanDate}T${hh.padStart(2, '0')}${mm.padStart(2, '0')}00`;
}

function formatDateOnly(dateStr: string): string {
  return dateStr.replace(/-/g, '');
}

function addMinutesToDateAndTime(
  dateStr: string,
  timeStr: string,
  minutesToAdd: number
): { date: string; time: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, hh, mm + minutesToAdd, 0));
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`,
    time: `${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())}`,
  };
}

function addOneDay(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10);
}

function buildRecurrenceRule(recurrence: 'none' | 'daily' | 'weekly' | 'monthly'): string | null {
  if (recurrence === 'daily') return 'RRULE:FREQ=DAILY';
  if (recurrence === 'weekly') return 'RRULE:FREQ=WEEKLY';
  if (recurrence === 'monthly') return 'RRULE:FREQ=MONTHLY';
  return null;
}

export function buildReminderIcs(reminder: CustomReminder): string {
  const dtStart = formatLocalDateTime(reminder.date, reminder.time);
  const end = addMinutesToDateAndTime(reminder.date, reminder.time, 15);
  const dtEnd = formatLocalDateTime(end.date, end.time);
  const rrule = buildRecurrenceRule(reminder.recurrence);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BiOn//Offline Personal Workspace//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:bion-reminder-${reminder.id}@bion.local`,
    `DTSTAMP:${formatUtcStamp()}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(reminder.title)}`,
    `DESCRIPTION:${escapeIcsText(reminder.message)}`,
    ...(rrule ? [rrule] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(reminder.message)}`,
    'TRIGGER:-PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

export function buildEventIcs(event: CalendarEvent): string {
  const rrule = buildRecurrenceRule(event.recurrence);
  const descriptionParts = [event.reminderMessage?.trim(), event.notes?.trim()].filter(Boolean);
  const description = descriptionParts.join('\n\n') || event.title;
  const triggerMinutes = event.reminderMinutes !== null ? event.reminderMinutes : 15;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BiOn//Offline Personal Workspace//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:bion-event-${event.id}@bion.local`,
    `DTSTAMP:${formatUtcStamp()}`,
  ];

  if (event.isAllDay) {
    const validEndDate = event.endDate >= event.startDate ? event.endDate : event.startDate;
    lines.push(`DTSTART;VALUE=DATE:${formatDateOnly(event.startDate)}`);
    lines.push(`DTEND;VALUE=DATE:${formatDateOnly(addOneDay(validEndDate))}`);
  } else {
    const startTime = event.startTime || '09:00';
    const fallbackEnd = addMinutesToDateAndTime(event.startDate, startTime, 60);
    let endDate = event.endDate >= event.startDate ? event.endDate : event.startDate;
    let endTime = event.endTime || fallbackEnd.time;
    if (!event.endTime && endDate === event.startDate && fallbackEnd.date > event.startDate) {
      endDate = fallbackEnd.date;
    }
    if (endDate === event.startDate && endTime < startTime) {
      endDate = fallbackEnd.date;
      endTime = fallbackEnd.time;
    }
    lines.push(`DTSTART:${formatLocalDateTime(event.startDate, startTime)}`);
    lines.push(`DTEND:${formatLocalDateTime(endDate, endTime)}`);
  }

  lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
  lines.push(`DESCRIPTION:${escapeIcsText(description)}`);
  lines.push(`CATEGORIES:${escapeIcsText(event.category)}`);
  if (rrule) lines.push(rrule);

  lines.push('BEGIN:VALARM');
  lines.push('ACTION:DISPLAY');
  lines.push(`DESCRIPTION:${escapeIcsText(event.reminderMessage?.trim() || event.title)}`);
  lines.push(`TRIGGER:-PT${triggerMinutes}M`);
  lines.push('END:VALARM');
  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');

  return `${lines.join('\r\n')}\r\n`;
}

export function sanitizeIcsFilename(title: string, fallback = 'reminder'): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${cleaned || fallback}.ics`;
}

export function downloadIcsFile(filename: string, icsContent: string): void {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
