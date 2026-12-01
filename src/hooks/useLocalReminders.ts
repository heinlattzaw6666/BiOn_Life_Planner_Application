import * as React from 'react';
import { db } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { expandEventsForRange } from '@/src/lib/calendarUtils';
import { getTodayDateString } from '@/src/lib/utils';
import type { AppSettings, CalendarEvent, TaskItem } from '@/src/types/models';

export interface InAppReminder {
  id: string;
  title: string;
  detail: string;
  source: 'event' | 'task';
}

function getCurrentTimeInTimezone(timezone: string): { date: string; minutesOfDay: number } {
  const date = getTodayDateString(timezone);
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    return { date, minutesOfDay: hour * 60 + minute };
  } catch {
    const now = new Date();
    return { date, minutesOfDay: now.getHours() * 60 + now.getMinutes() };
  }
}

function parseMinutes(timeStr?: string): number | null {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

export function useLocalReminders(settings: AppSettings) {
  const [activeReminders, setActiveReminders] = React.useState<InAppReminder[]>([]);
  const notifiedKeysRef = React.useRef<Set<string>>(new Set());

  const { data: events = [] } = useLiveQuery<CalendarEvent[]>(() => db.events.toArray(), []);
  const { data: tasks = [] } = useLiveQuery<TaskItem[]>(() => db.tasks.toArray(), []);

  React.useEffect(() => {
    const checkReminders = () => {
      const { date: today, minutesOfDay } = getCurrentTimeInTimezone(settings.timezone);

      const triggerNotification = (key: string, title: string, detail: string, source: 'event' | 'task') => {
        if (notifiedKeysRef.current.has(key)) return;
        notifiedKeysRef.current.add(key);

        if (
          settings.notificationsEnabled &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(title, { body: detail });
          } catch {
            // Fall back to in-app banner below
          }
        }

        setActiveReminders((prev) => [{ id: key, title, detail, source }, ...prev].slice(0, 3));
      };

      const todaysExpandedEvents = expandEventsForRange(events, today, today).get(today) ?? [];
      for (const { event: ev } of todaysExpandedEvents) {
        if (ev.reminderMinutes === null || ev.isAllDay || !ev.startTime) continue;
        const evMins = parseMinutes(ev.startTime);
        if (evMins === null) continue;
        const diff = evMins - minutesOfDay;
        if (diff >= 0 && diff <= ev.reminderMinutes) {
          triggerNotification(
            `ev-${ev.id}-${today}`,
            ev.title,
            `Starts at ${ev.startTime} · ${ev.category}`,
            'event'
          );
        }
      }

      for (const task of tasks) {
        if (task.status === 'completed' || task.dueDate !== today || !task.dueTime) continue;
        const taskMins = parseMinutes(task.dueTime);
        if (taskMins === null) continue;
        const diff = taskMins - minutesOfDay;
        if (diff >= 0 && diff <= 15) {
          triggerNotification(
            `task-${task.id}-${today}`,
            `Task due: ${task.title}`,
            `Due at ${task.dueTime} · ${task.priority} priority`,
            'task'
          );
        }
      }
    };

    checkReminders();
    const interval = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(interval);
  }, [events, tasks, settings.timezone, settings.notificationsEnabled]);

  const dismissReminder = React.useCallback((id: string) => {
    setActiveReminders((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { activeReminders, dismissReminder };
}
