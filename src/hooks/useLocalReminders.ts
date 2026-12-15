import * as React from 'react';
import {
  db,
  markReminderTriggered,
  snoozeCustomReminder,
  toggleReminderCompleted,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { doesReminderMatchDate, expandEventsForRange } from '@/src/lib/calendarUtils';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import { getAddDaysDateString, getTodayDateString } from '@/src/lib/utils';
import type {
  AppSettings,
  CalendarEvent,
  CustomReminder,
  TaskItem,
} from '@/src/types/models';

export interface InAppReminder {
  id: string;
  reminderId?: string;
  isRecurringCustom?: boolean;
  title: string;
  detail: string;
  timeLabel?: string;
  source: 'event' | 'task' | 'custom';
}

export interface TestReminderPayload {
  title: string;
  message: string;
  soundEnabled?: boolean;
}

export const TEST_REMINDER_EVENT = 'bion-test-reminder';

export function dispatchTestReminder(payload: TestReminderPayload): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<TestReminderPayload>(TEST_REMINDER_EVENT, { detail: payload }));
}

export function playReminderChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number, peakGain: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(587.33, 0, 0.28, 0.12); // D5
    playTone(880.0, 0.14, 0.42, 0.1); // A5

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Browser autoplay policy may block audio before user gesture
  }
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

function diffDaysYmd(fromYmd: string, toYmd: string): number {
  const [fy, fm, fd] = fromYmd.split('-').map(Number);
  const [ty, tm, td] = toYmd.split('-').map(Number);
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / 86_400_000);
}

export function useLocalReminders(settings: AppSettings) {
  const [activeReminders, setActiveReminders] = React.useState<InAppReminder[]>([]);
  const notifiedKeysRef = React.useRef<Set<string>>(new Set());
  const snoozeTimersRef = React.useRef<number[]>([]);

  const { data: events = [] } = useLiveQuery<CalendarEvent[]>(() => db.events.toArray(), []);
  const { data: tasks = [] } = useLiveQuery<TaskItem[]>(() => db.tasks.toArray(), []);
  const { data: customReminders = [] } = useLiveQuery<CustomReminder[]>(
    () => db.reminders.toArray(),
    []
  );

  React.useEffect(() => {
    return () => {
      for (const id of snoozeTimersRef.current) {
        window.clearTimeout(id);
      }
      snoozeTimersRef.current = [];
    };
  }, []);

  const sendDeviceNotification = React.useCallback(
    (title: string, body: string, tag?: string) => {
      if (
        settings.notificationsEnabled &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification(title, { body, tag });
        } catch {
          // Fall back to in-app banner
        }
      }
    },
    [settings.notificationsEnabled]
  );

  React.useEffect(() => {
    const handleTestReminder = (evt: Event) => {
      const customEvt = evt as CustomEvent<TestReminderPayload>;
      const title = customEvt.detail?.title || 'BiOn Reminder';
      const message = customEvt.detail?.message || 'Test reminder alert';
      const sound = customEvt.detail?.soundEnabled ?? true;

      if (sound) {
        playReminderChime();
      }
      sendDeviceNotification(title, message, `test-${Date.now()}`);
      setActiveReminders((prev) =>
        [
          {
            id: `test-${Date.now()}`,
            title,
            detail: message,
            source: 'custom' as const,
          },
          ...prev,
        ].slice(0, 4)
      );
    };

    window.addEventListener(TEST_REMINDER_EVENT, handleTestReminder);
    return () => window.removeEventListener(TEST_REMINDER_EVENT, handleTestReminder);
  }, [sendDeviceNotification]);

  React.useEffect(() => {
    const t = getTranslations(settings.language);

    const checkReminders = () => {
      const { date: today, minutesOfDay } = getCurrentTimeInTimezone(settings.timezone);
      const nowMs = Date.now();

      const triggerNotification = (
        key: string,
        item: InAppReminder,
        options?: { sound?: boolean; tag?: string; replacePrefix?: string }
      ) => {
        if (notifiedKeysRef.current.has(key)) return;
        notifiedKeysRef.current.add(key);

        if (options?.sound) {
          playReminderChime();
        }
        sendDeviceNotification(item.title, item.detail, options?.tag ?? key);
        setActiveReminders((prev) => {
          const deduped = prev.filter((existing) => {
            if (existing.id === item.id) return false;
            if (options?.replacePrefix && existing.id.startsWith(options.replacePrefix)) {
              return false;
            }
            return true;
          });
          return [item, ...deduped].slice(0, 4);
        });
      };

      // 1. Custom offline user reminders (exact time + custom message + snooze)
      for (const rem of customReminders) {
        if (!rem.enabled || rem.completed) continue;

        if (typeof rem.snoozedUntilMs === 'number' && nowMs >= rem.snoozedUntilMs) {
          const snoozeKey = `custom-snooze-${rem.id}-${rem.snoozedUntilMs}`;
          if (!notifiedKeysRef.current.has(snoozeKey)) {
            void markReminderTriggered(rem.id, today);
            triggerNotification(
              snoozeKey,
              {
                id: snoozeKey,
                reminderId: rem.id,
                isRecurringCustom: rem.recurrence !== 'none',
                title: rem.title,
                detail: rem.message,
                timeLabel: rem.time,
                source: 'custom',
              },
              { sound: rem.soundEnabled, tag: `bion-rem-${rem.id}` }
            );
          }
          continue;
        }

        if (!doesReminderMatchDate(rem, today)) continue;
        if (rem.lastTriggeredDate === today) continue;

        const targetMins = parseMinutes(rem.time);
        if (targetMins === null) continue;

        if (minutesOfDay >= targetMins) {
          const key = `custom-${rem.id}-${today}-${rem.time}`;
          if (!notifiedKeysRef.current.has(key)) {
            void markReminderTriggered(rem.id, today);
            triggerNotification(
              key,
              {
                id: key,
                reminderId: rem.id,
                isRecurringCustom: rem.recurrence !== 'none',
                title: rem.title,
                detail: rem.message,
                timeLabel: rem.time,
                source: 'custom',
              },
              { sound: rem.soundEnabled, tag: `bion-rem-${rem.id}-${today}` }
            );
          }
        }
      }

      // 2. Calendar Event reminders (look ahead up to 7 days for 1-day-before & cross-midnight reminders)
      const lookaheadEnd = getAddDaysDateString(today, 7);
      const upcomingEventsByDate = expandEventsForRange(events, today, lookaheadEnd);
      for (const [occurrenceDate, occurrences] of upcomingEventsByDate.entries()) {
        const dayOffset = diffDaysYmd(today, occurrenceDate);
        if (dayOffset < 0) continue;

        for (const { event: ev } of occurrences) {
          if (ev.reminderMinutes === null || ev.isAllDay || !ev.startTime) continue;
          const evMins = parseMinutes(ev.startTime);
          if (evMins === null) continue;

          const minutesUntilStart = dayOffset * 1440 + evMins - minutesOfDay;
          if (minutesUntilStart >= 0 && minutesUntilStart <= ev.reminderMinutes) {
            const schedulePrefix = `ev-${ev.id}-${occurrenceDate}-`;
            const key = `${schedulePrefix}${ev.startTime}-${ev.reminderMinutes}`;
            const timeText =
              dayOffset === 0 ? ev.startTime : `${occurrenceDate} ${ev.startTime}`;
            const catLabel = translateCategory(settings.language, ev.category);
            const defaultDetail =
              dayOffset === 0
                ? `${t.reminders.startsAt} ${ev.startTime} · ${catLabel}`
                : `${occurrenceDate} · ${t.reminders.startsAt} ${ev.startTime} · ${catLabel}`;
            const detail = ev.reminderMessage?.trim()
              ? `${ev.reminderMessage.trim()} (${timeText})`
              : defaultDetail;

            triggerNotification(
              key,
              {
                id: key,
                title: ev.title,
                detail,
                timeLabel: timeText,
                source: 'event',
              },
              {
                sound: true,
                tag: `bion-ev-${ev.id}-${occurrenceDate}`,
                replacePrefix: schedulePrefix,
              }
            );
          }
        }
      }

      // 3. Task due-time reminders
      for (const task of tasks) {
        if (task.status === 'completed' || task.dueDate !== today || !task.dueTime) continue;
        const taskMins = parseMinutes(task.dueTime);
        if (taskMins === null) continue;
        const diff = taskMins - minutesOfDay;
        if (diff >= 0 && diff <= 15) {
          const schedulePrefix = `task-${task.id}-${today}-`;
          const key = `${schedulePrefix}${task.dueTime}`;
          triggerNotification(
            key,
            {
              id: key,
              title: `${t.reminders.taskDuePrefix} ${task.title}`,
              detail: `${t.reminders.dueAt} ${task.dueTime} · ${t.priorities[task.priority]} ${t.reminders.prioritySuffix}`,
              timeLabel: task.dueTime,
              source: 'task',
            },
            {
              sound: false,
              tag: `bion-task-${task.id}-${today}`,
              replacePrefix: schedulePrefix,
            }
          );
        }
      }
    };

    checkReminders();
    const interval = window.setInterval(checkReminders, 15000);
    const handleFocus = () => checkReminders();
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkReminders();
      }
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [
    events,
    tasks,
    customReminders,
    settings.timezone,
    settings.notificationsEnabled,
    settings.language,
    sendDeviceNotification,
  ]);

  const dismissReminder = React.useCallback((id: string) => {
    setActiveReminders((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const snoozeReminder = React.useCallback(
    async (item: InAppReminder, minutes = 10) => {
      setActiveReminders((prev) => prev.filter((r) => r.id !== item.id));
      if (item.reminderId) {
        await snoozeCustomReminder(item.reminderId, minutes);
        return;
      }
      const timerId = window.setTimeout(() => {
        playReminderChime();
        sendDeviceNotification(item.title, item.detail, `snooze-${item.id}`);
        setActiveReminders((prev) =>
          [{ ...item, id: `${item.id}-snooze-${Date.now()}` }, ...prev].slice(0, 4)
        );
      }, minutes * 60_000);
      snoozeTimersRef.current.push(timerId);
    },
    [sendDeviceNotification]
  );

  const completeCustomReminder = React.useCallback(async (item: InAppReminder) => {
    setActiveReminders((prev) => prev.filter((r) => r.id !== item.id));
    if (item.reminderId && !item.isRecurringCustom) {
      await toggleReminderCompleted(item.reminderId);
    }
  }, []);

  return {
    activeReminders,
    dismissReminder,
    snoozeReminder,
    completeCustomReminder,
  };
}
