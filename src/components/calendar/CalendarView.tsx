import * as React from 'react';
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { EventDialog } from '@/src/components/shared/EventDialog';
import { TaskDialog } from '@/src/components/shared/TaskDialog';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Select } from '@/src/components/ui/FormControls';
import { db, toggleTaskCompletion, updateAppSettings } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import {
  expandEventsForRange,
  formatMonthTitle,
  getMonthGridDates,
  getWeekDates,
  getWeekdayHeaders,
  groupTasksByDate,
} from '@/src/lib/calendarUtils';
import {
  cn,
  formatDisplayDate,
  formatShortDate,
  getAddDaysDateString,
  getTodayDateString,
} from '@/src/lib/utils';
import type {
  AppSettings,
  CalendarEvent,
  EventCategory,
  TaskItem,
} from '@/src/types/models';

interface CalendarViewProps {
  settings: AppSettings;
}

type CalendarMode = 'month' | 'week' | 'day';

export function CalendarView({ settings }: CalendarViewProps) {
  const today = getTodayDateString(settings.timezone);

  const [viewMode, setViewMode] = React.useState<CalendarMode>('month');
  const [selectedDate, setSelectedDate] = React.useState<string>(today);
  const [cursorYear, setCursorYear] = React.useState<number>(() => Number(today.slice(0, 4)));
  const [cursorMonth, setCursorMonth] = React.useState<number>(() => Number(today.slice(5, 7)) - 1);
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const [showTasksOnCalendar, setShowTasksOnCalendar] = React.useState<boolean>(true);

  const [eventDialogOpen, setEventDialogOpen] = React.useState(false);
  const [editingEvent, setEditingEvent] = React.useState<CalendarEvent | null>(null);
  const [taskDialogOpen, setTaskDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItem | null>(null);
  const [notifFeedback, setNotifFeedback] = React.useState<string | null>(null);

  const { data: events = [] } = useLiveQuery<CalendarEvent[]>(() => db.events.toArray(), []);
  const { data: tasks = [] } = useLiveQuery<TaskItem[]>(() => db.tasks.toArray(), []);

  const filteredEvents = React.useMemo(() => {
    if (categoryFilter === 'all') return events;
    return events.filter((ev) => ev.category === (categoryFilter as EventCategory));
  }, [events, categoryFilter]);

  const monthDates = React.useMemo(
    () => getMonthGridDates(cursorYear, cursorMonth, settings.firstDayOfWeek),
    [cursorYear, cursorMonth, settings.firstDayOfWeek]
  );

  const weekDates = React.useMemo(
    () => getWeekDates(selectedDate, settings.firstDayOfWeek),
    [selectedDate, settings.firstDayOfWeek]
  );

  const rangeStart =
    viewMode === 'month'
      ? monthDates[0]
      : viewMode === 'week'
        ? weekDates[0]
        : selectedDate;
  const rangeEnd =
    viewMode === 'month'
      ? monthDates[monthDates.length - 1]
      : viewMode === 'week'
        ? weekDates[weekDates.length - 1]
        : selectedDate;

  const eventsByDate = React.useMemo(
    () => expandEventsForRange(filteredEvents, rangeStart, rangeEnd),
    [filteredEvents, rangeStart, rangeEnd]
  );

  const allTasksByDate = React.useMemo(
    () => groupTasksByDate(tasks, today),
    [tasks, today]
  );

  const tasksByDate = React.useMemo(
    () => (showTasksOnCalendar ? allTasksByDate : new Map<string, TaskItem[]>()),
    [allTasksByDate, showTasksOnCalendar]
  );

  const weekdayHeaders = React.useMemo(
    () => getWeekdayHeaders(settings.firstDayOfWeek, settings.dateFormat),
    [settings.firstDayOfWeek, settings.dateFormat]
  );

  const syncSelectedDateToMonth = (nextYear: number, nextMonthZeroBased: number) => {
    const nextMonthPrefix = `${nextYear}-${String(nextMonthZeroBased + 1).padStart(2, '0')}`;
    if (today.startsWith(nextMonthPrefix)) {
      setSelectedDate(today);
    } else if (!selectedDate.startsWith(nextMonthPrefix)) {
      setSelectedDate(`${nextMonthPrefix}-01`);
    }
  };

  const handlePrev = () => {
    if (viewMode === 'month') {
      const nextYear = cursorMonth === 0 ? cursorYear - 1 : cursorYear;
      const nextMonth = cursorMonth === 0 ? 11 : cursorMonth - 1;
      setCursorYear(nextYear);
      setCursorMonth(nextMonth);
      syncSelectedDateToMonth(nextYear, nextMonth);
    } else if (viewMode === 'week') {
      const next = getAddDaysDateString(selectedDate, -7);
      setSelectedDate(next);
      setCursorYear(Number(next.slice(0, 4)));
      setCursorMonth(Number(next.slice(5, 7)) - 1);
    } else {
      const next = getAddDaysDateString(selectedDate, -1);
      setSelectedDate(next);
      setCursorYear(Number(next.slice(0, 4)));
      setCursorMonth(Number(next.slice(5, 7)) - 1);
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      const nextYear = cursorMonth === 11 ? cursorYear + 1 : cursorYear;
      const nextMonth = cursorMonth === 11 ? 0 : cursorMonth + 1;
      setCursorYear(nextYear);
      setCursorMonth(nextMonth);
      syncSelectedDateToMonth(nextYear, nextMonth);
    } else if (viewMode === 'week') {
      const next = getAddDaysDateString(selectedDate, 7);
      setSelectedDate(next);
      setCursorYear(Number(next.slice(0, 4)));
      setCursorMonth(Number(next.slice(5, 7)) - 1);
    } else {
      const next = getAddDaysDateString(selectedDate, 1);
      setSelectedDate(next);
      setCursorYear(Number(next.slice(0, 4)));
      setCursorMonth(Number(next.slice(5, 7)) - 1);
    }
  };

  const handleJumpToday = () => {
    setSelectedDate(today);
    setCursorYear(Number(today.slice(0, 4)));
    setCursorMonth(Number(today.slice(5, 7)) - 1);
  };

  const openNewEvent = (dateStr = selectedDate) => {
    setSelectedDate(dateStr);
    setEditingEvent(null);
    setEventDialogOpen(true);
  };

  const openEditEvent = (ev: CalendarEvent) => {
    setEditingEvent(ev);
    setEventDialogOpen(true);
  };

  const openNewTask = (dateStr = selectedDate) => {
    setSelectedDate(dateStr);
    setEditingTask(null);
    setTaskDialogOpen(true);
  };

  const openEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setTaskDialogOpen(true);
  };

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setNotifFeedback('Browser notifications are unavailable here; in-app alerts remain active.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      await updateAppSettings({ notificationsEnabled: true });
      setNotifFeedback('Local reminders enabled.');
    } else {
      await updateAppSettings({ notificationsEnabled: false });
      setNotifFeedback('Notification permission denied; in-app alerts will still show.');
    }
    window.setTimeout(() => setNotifFeedback(null), 3500);
  };

  const currentMonthPrefix = `${cursorYear}-${String(cursorMonth + 1).padStart(2, '0')}`;
  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];
  const selectedDayTasks = allTasksByDate.get(selectedDate) ?? [];

  const headerTitle =
    viewMode === 'month'
      ? formatMonthTitle(cursorYear, cursorMonth, settings.dateFormat)
      : viewMode === 'week'
        ? `${formatShortDate(weekDates[0], settings.dateFormat)} – ${formatShortDate(
            weekDates[6],
            settings.dateFormat
          )}`
        : formatDisplayDate(selectedDate, settings.dateFormat, settings.timezone);

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-[#232836] bg-white dark:bg-[#12151c] p-0.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous period"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1b202b] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleJumpToday}
              className="min-h-[36px] px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#1b202b] rounded-lg cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next period"
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1b202b] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <h2 className="font-display text-lg md:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 ml-1 tabular-nums">
            {headerTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Switch */}
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 dark:bg-[#12151c] border border-slate-200/80 dark:border-[#232836]">
            {(['month', 'week', 'day'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={cn(
                  'min-h-[32px] px-3 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer',
                  viewMode === mode
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1e2432] dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                {mode}
              </button>
            ))}
          </div>

          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter events by category"
            className="w-36 min-h-[38px] text-xs"
          >
            <option value="all">All Categories</option>
            <option value="School">School</option>
            <option value="Part-time Work">Part-time Work</option>
            <option value="Study">Study</option>
            <option value="Personal">Personal</option>
            <option value="Important Deadline">Important Deadline</option>
          </Select>

          <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-[#232836] bg-white dark:bg-[#12151c] px-3 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showTasksOnCalendar}
              onChange={(e) => setShowTasksOnCalendar(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Show Tasks</span>
          </label>

          {!settings.notificationsEnabled ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleEnableNotifications()}
              title="Enable local reminders"
            >
              <Bell className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reminders</span>
            </Button>
          ) : null}

          <Button variant="outline" size="sm" onClick={() => openNewTask(selectedDate)}>
            <Plus className="h-3.5 w-3.5" />
            <span>Task</span>
          </Button>
          <Button variant="primary" size="sm" onClick={() => openNewEvent(selectedDate)}>
            <Plus className="h-3.5 w-3.5" />
            <span>Event</span>
          </Button>
        </div>
      </div>

      {notifFeedback ? (
        <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2 text-xs text-indigo-700 dark:text-indigo-300">
          {notifFeedback}
        </div>
      ) : null}

      {/* MONTH VIEW (Desktop / Tablet Table Grid + Mobile Matrix) */}
      {viewMode === 'month' ? (
        <div className="space-y-4">
          <Card className="overflow-hidden">
            {/* Weekday Header Row */}
            <div className="grid grid-cols-7 border-b border-slate-200/90 dark:border-[#232836] bg-slate-50/80 dark:bg-[#0f1218]">
              {weekdayHeaders.map((label) => (
                <div
                  key={label}
                  className="py-2.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400"
                >
                  {label}
                </div>
              ))}
            </div>

            {/* 7-Column Calendar Table Grid */}
            <div className="grid grid-cols-7">
              {monthDates.map((dateStr) => {
                const isCurrentMonth = dateStr.startsWith(currentMonthPrefix);
                const isToday = dateStr === today;
                const isSelected = dateStr === selectedDate;
                const dayNumber = Number(dateStr.slice(8, 10));

                const dayEvents = eventsByDate.get(dateStr) ?? [];
                const dayTasks = tasksByDate.get(dateStr) ?? [];

                const maxVisibleEvents = 2;
                const maxVisibleTasks = 2;
                const visibleEvents = dayEvents.slice(0, maxVisibleEvents);
                const visibleTasks = dayTasks.slice(0, maxVisibleTasks);
                const hiddenCount =
                  Math.max(0, dayEvents.length - maxVisibleEvents) +
                  Math.max(0, dayTasks.length - maxVisibleTasks);

                return (
                  <div
                    key={dateStr}
                    onClick={() => setSelectedDate(dateStr)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedDate(dateStr);
                      }
                    }}
                    className={cn(
                      'min-h-[68px] md:min-h-[126px] border-r border-b border-slate-200/80 dark:border-[#232836] p-1.5 md:p-2 flex flex-col gap-1 text-left transition-colors cursor-pointer [&:nth-child(7n)]:border-r-0',
                      !isCurrentMonth && 'bg-slate-50/50 dark:bg-[#0d1016]',
                      isSelected &&
                        'bg-indigo-50/50 dark:bg-indigo-500/[0.06] ring-1 ring-inset ring-indigo-500/40'
                    )}
                  >
                    {/* Cell Day Number Row */}
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium tabular-nums',
                          isToday
                            ? 'bg-indigo-600 text-white font-semibold'
                            : isCurrentMonth
                              ? 'text-slate-800 dark:text-slate-200'
                              : 'text-slate-400 dark:text-slate-600'
                        )}
                      >
                        {dayNumber}
                      </span>

                      {(dayEvents.length > 0 || dayTasks.length > 0) && (
                        <span className="md:hidden text-[10px] font-mono-num text-slate-400">
                          {dayEvents.length + dayTasks.length}
                        </span>
                      )}
                    </div>

                    {/* Mobile Dot Summary */}
                    <div className="flex md:hidden flex-wrap gap-1 mt-0.5">
                      {dayEvents.slice(0, 3).map((item, idx) => (
                        <span
                          key={`${item.event.id}-${idx}`}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: item.event.color }}
                        />
                      ))}
                      {dayTasks.length > 0 ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      ) : null}
                    </div>

                    {/* Desktop / Tablet Day Box Items (Events + Task Titles) */}
                    <div className="hidden md:flex flex-col gap-1 min-w-0">
                      {visibleEvents.map(({ event }) => (
                        <button
                          key={`${event.id}-${dateStr}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditEvent(event);
                          }}
                          className="w-full text-left rounded-md px-1.5 py-0.5 text-[11px] leading-tight truncate flex items-center gap-1.5 bg-slate-100/90 hover:bg-slate-200/80 dark:bg-[#1a1f2b] dark:hover:bg-[#232938] text-slate-800 dark:text-slate-200 cursor-pointer"
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: event.color }}
                          />
                          <span className="truncate">
                            {!event.isAllDay && event.startTime ? `${event.startTime} ` : ''}
                            {event.title}
                          </span>
                        </button>
                      ))}

                      {visibleTasks.map((task) => {
                        const isDone = task.status === 'completed';
                        return (
                          <div
                            key={task.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditTask(task);
                            }}
                            className={cn(
                              'w-full rounded-md border px-1.5 py-0.5 text-[11px] leading-tight flex items-center gap-1.5 cursor-pointer transition-colors',
                              isDone
                                ? 'border-slate-200/60 bg-slate-50/70 text-slate-400 dark:border-[#232836]/60 dark:bg-[#10131a] dark:text-slate-500'
                                : 'border-indigo-500/25 bg-indigo-50/70 text-slate-900 hover:bg-indigo-100/70 dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-slate-100 dark:hover:bg-indigo-500/20'
                            )}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void toggleTaskCompletion(task.id);
                              }}
                              aria-label={
                                isDone
                                  ? `Mark "${task.title}" incomplete`
                                  : `Mark "${task.title}" complete`
                              }
                              className={cn(
                                'h-3.5 w-3.5 rounded border flex items-center justify-center shrink-0 cursor-pointer',
                                isDone
                                  ? 'border-indigo-600 bg-indigo-600 text-white'
                                  : 'border-slate-400 dark:border-slate-500'
                              )}
                            >
                              {isDone ? <Check className="h-2.5 w-2.5" /> : null}
                            </button>
                            <span className={cn('truncate', isDone && 'line-through')}>
                              {task.title}
                            </span>
                          </div>
                        );
                      })}

                      {hiddenCount > 0 ? (
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 px-1 tabular-nums">
                          +{hiddenCount} more
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Selected Day Agenda Details Panel */}
          <Card>
            <CardHeader className="flex-wrap">
              <div className="min-w-0">
                <CardTitle>
                  {formatDisplayDate(selectedDate, settings.dateFormat, settings.timezone)}
                </CardTitle>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {selectedDayEvents.length} events · {selectedDayTasks.length} tasks
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => openNewTask(selectedDate)}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Task</span>
                </Button>
                <Button variant="primary" size="sm" onClick={() => openNewEvent(selectedDate)}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Event</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Day Events */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Events
                </h3>
                {selectedDayEvents.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                    No events on this day.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                    {selectedDayEvents.map(({ event }) => (
                      <li key={event.id} className="py-2.5 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          onClick={() => openEditEvent(event)}
                          className="w-full text-left flex items-center justify-between gap-3 hover:opacity-80 cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: event.color }}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {event.title}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {event.category}
                                {event.recurrence !== 'none' ? ` · ${event.recurrence}` : ''}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400 shrink-0">
                            {event.isAllDay
                              ? 'All day'
                              : `${event.startTime ?? ''}${event.endTime ? `–${event.endTime}` : ''}`}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Day Tasks */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Tasks
                </h3>
                {selectedDayTasks.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                    No tasks scheduled for this day.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                    {selectedDayTasks.map((task) => {
                      const isDone = task.status === 'completed';
                      return (
                        <li
                          key={task.id}
                          className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => void toggleTaskCompletion(task.id)}
                              aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
                              className={cn(
                                'h-5 w-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer',
                                isDone
                                  ? 'border-indigo-600 bg-indigo-600 text-white'
                                  : 'border-slate-300 dark:border-slate-600'
                              )}
                            >
                              {isDone ? <Check className="h-3.5 w-3.5" /> : null}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditTask(task)}
                              className="min-w-0 flex-1 text-left cursor-pointer hover:opacity-80"
                            >
                              <p
                                className={cn(
                                  'text-sm font-medium truncate',
                                  isDone
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-900 dark:text-slate-100'
                                )}
                              >
                                {task.title}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {task.category} · {task.priority}
                                {task.dueTime ? ` · ${task.dueTime}` : ''}
                              </p>
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* WEEK VIEW */}
      {viewMode === 'week' ? (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDates.map((dateStr) => {
            const isToday = dateStr === today;
            const dayEvents = eventsByDate.get(dateStr) ?? [];
            const dayTasks = tasksByDate.get(dateStr) ?? [];

            return (
              <Card
                key={dateStr}
                className={cn(isToday && 'ring-1 ring-indigo-500/50')}
              >
                <CardHeader className="px-3.5 pt-3.5 pb-2 border-b border-slate-200/70 dark:border-[#232836]">
                  <div>
                    <p
                      className={cn(
                        'text-xs font-semibold tabular-nums',
                        isToday
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-800 dark:text-slate-200'
                      )}
                    >
                      {formatShortDate(dateStr, settings.dateFormat)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewTask(dateStr)}
                    aria-label={`Add task on ${dateStr}`}
                    className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-[#1b202b] dark:hover:text-slate-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </CardHeader>
                <CardContent className="px-3.5 py-3 space-y-2">
                  {dayEvents.map(({ event }) => (
                    <button
                      key={`${event.id}-${dateStr}`}
                      type="button"
                      onClick={() => openEditEvent(event)}
                      className="w-full text-left rounded-lg bg-slate-100/90 dark:bg-[#1a1f2b] px-2.5 py-1.5 text-xs hover:opacity-85 cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: event.color }}
                        />
                        <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {event.title}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                        {event.isAllDay ? 'All day' : event.startTime ?? ''}
                      </p>
                    </button>
                  ))}

                  {dayTasks.map((task) => {
                    const isDone = task.status === 'completed';
                    return (
                      <div
                        key={task.id}
                        className="rounded-lg border border-indigo-500/25 bg-indigo-50/60 dark:bg-indigo-500/10 px-2 py-1.5 flex items-center gap-2 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => void toggleTaskCompletion(task.id)}
                          className={cn(
                            'h-4 w-4 rounded border flex items-center justify-center shrink-0 cursor-pointer',
                            isDone
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-400 dark:border-slate-500'
                          )}
                        >
                          {isDone ? <Check className="h-3 w-3" /> : null}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditTask(task)}
                          className={cn(
                            'text-left truncate flex-1 cursor-pointer',
                            isDone
                              ? 'line-through text-slate-400'
                              : 'text-slate-900 dark:text-slate-100'
                          )}
                        >
                          {task.title}
                        </button>
                      </div>
                    );
                  })}

                  {dayEvents.length === 0 && dayTasks.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-2">Open day</p>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* DAY VIEW */}
      {viewMode === 'day' ? (
        <Card>
          <CardHeader className="flex-wrap">
            <CardTitle className="min-w-0">
              Daily Agenda — {formatDisplayDate(selectedDate, settings.dateFormat, settings.timezone)}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => openNewTask(selectedDate)}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </Button>
              <Button variant="primary" size="sm" onClick={() => openNewEvent(selectedDate)}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Event</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Scheduled Events ({selectedDayEvents.length})
              </h3>
              {selectedDayEvents.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No events scheduled for this date.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                  {selectedDayEvents.map(({ event }) => (
                    <li key={event.id} className="py-3">
                      <button
                        type="button"
                        onClick={() => openEditEvent(event)}
                        className="w-full text-left flex items-center justify-between gap-4 cursor-pointer hover:opacity-85"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{ backgroundColor: event.color }}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                              {event.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {event.category}
                              {event.notes ? ` · ${event.notes}` : ''}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300 shrink-0">
                          {event.isAllDay
                            ? 'All day'
                            : `${event.startTime ?? ''}${event.endTime ? ` – ${event.endTime}` : ''}`}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200/80 dark:border-[#232836]">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Tasks ({selectedDayTasks.length})
              </h3>
              {selectedDayTasks.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No tasks due on this date.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-[#232836]">
                  {selectedDayTasks.map((task) => {
                    const isDone = task.status === 'completed';
                    return (
                      <li key={task.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => void toggleTaskCompletion(task.id)}
                            className={cn(
                              'h-5 w-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer',
                              isDone
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-300 dark:border-slate-600'
                            )}
                          >
                            {isDone ? <Check className="h-3.5 w-3.5" /> : null}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditTask(task)}
                            className="text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <p
                              className={cn(
                                'text-sm font-medium',
                                isDone
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-900 dark:text-slate-100'
                              )}
                            >
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {task.category} · {task.priority} priority
                              {task.dueTime ? ` · ${task.dueTime}` : ''}
                            </p>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <EventDialog
        open={eventDialogOpen}
        onClose={() => setEventDialogOpen(false)}
        defaultDate={selectedDate}
        editingEvent={editingEvent}
      />

      <TaskDialog
        open={taskDialogOpen}
        onClose={() => setTaskDialogOpen(false)}
        defaultDate={selectedDate}
        events={events}
        editingTask={editingTask}
      />
    </div>
  );
}
