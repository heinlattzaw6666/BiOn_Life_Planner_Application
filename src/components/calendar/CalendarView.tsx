import * as React from 'react';
import {
  Bell,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import { EventDialog } from '@/src/components/shared/EventDialog';
import { TaskDialog } from '@/src/components/shared/TaskDialog';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Select } from '@/src/components/ui/FormControls';
import {
  db,
  toggleReminderCompleted,
  toggleTaskCompletion,
  updateAppSettings,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import {
  doesReminderMatchDate,
  expandEventsForRange,
  formatMonthTitle,
  getMonthGridDates,
  getWeekDates,
  getWeekdayHeaders,
  groupTasksByDate,
} from '@/src/lib/calendarUtils';
import {
  ALL_HOLIDAY_COUNTRIES,
  getHolidayLocalizedName,
  getHolidaysInRange,
  resolveHolidayCalendars,
  type GlobalHoliday,
} from '@/src/lib/holidays';
import { getMergedCategories } from '@/src/lib/categories';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import {
  buildEventIcs,
  buildReminderIcs,
  downloadIcsFile,
  sanitizeIcsFilename,
} from '@/src/lib/icsExport';
import {
  cn,
  formatDisplayDate,
  formatShortDate,
  getAddDaysDateString,
  getTodayDateString,
} from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type {
  AppSettings,
  CalendarEvent,
  CustomReminder,
  EventCategory,
  HolidayCountry,
  TaskItem,
} from '@/src/types/models';

interface CalendarViewProps {
  settings: AppSettings;
}

type CalendarMode = 'month' | 'week' | 'day';

function getDayOfWeekYmd(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sun, 6 = Sat
}

export function CalendarView({ settings }: CalendarViewProps) {
  const today = getTodayDateString(settings.timezone);
  const t = getTranslations(settings.language);
  const cat = (val: string) => translateCategory(settings.language, val);

  const [viewMode, setViewMode] = React.useState<CalendarMode>('month');
  const [selectedDate, setSelectedDate] = React.useState<string>(today);
  const [cursorYear, setCursorYear] = React.useState<number>(() => Number(today.slice(0, 4)));
  const [cursorMonth, setCursorMonth] = React.useState<number>(() => Number(today.slice(5, 7)) - 1);
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const [showTasksOnCalendar, setShowTasksOnCalendar] = React.useState<boolean>(true);
  const [filtersOpen, setFiltersOpen] = React.useState<boolean>(false);
  const filtersMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!filtersOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (filtersMenuRef.current && !filtersMenuRef.current.contains(e.target as Node)) {
        setFiltersOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFiltersOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [filtersOpen]);

  const openRemindersModal = useAppStore((s) => s.openRemindersModal);
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);

  const [eventDialogOpen, setEventDialogOpen] = React.useState(false);
  const [editingEvent, setEditingEvent] = React.useState<CalendarEvent | null>(null);
  const [taskDialogOpen, setTaskDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItem | null>(null);

  const { data: events = [] } = useLiveQuery<CalendarEvent[]>(() => db.events.toArray(), []);
  const { data: tasks = [] } = useLiveQuery<TaskItem[]>(() => db.tasks.toArray(), []);
  const { data: reminders = [] } = useLiveQuery<CustomReminder[]>(() => db.reminders.toArray(), []);

  const eventCategories = React.useMemo(
    () =>
      getMergedCategories(
        'event',
        settings.customCategories,
        events.map((ev) => ev.category)
      ),
    [settings.customCategories, events]
  );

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

  const activeHolidayCountries = React.useMemo(
    () => resolveHolidayCalendars(settings.holidayCalendars),
    [settings.holidayCalendars]
  );

  const holidaysByDate = React.useMemo(
    () => getHolidaysInRange(rangeStart, rangeEnd, activeHolidayCountries),
    [rangeStart, rangeEnd, activeHolidayCountries]
  );

  const remindersByDate = React.useMemo(() => {
    const map = new Map<string, CustomReminder[]>();
    const activeReminders = reminders.filter((r) => r.enabled);
    const visibleDates =
      viewMode === 'month' ? monthDates : viewMode === 'week' ? weekDates : [selectedDate];
    for (const dateStr of visibleDates) {
      const matched = activeReminders
        .filter((r) => doesReminderMatchDate(r, dateStr))
        .sort((a, b) => a.time.localeCompare(b.time));
      if (matched.length > 0) {
        map.set(dateStr, matched);
      }
    }
    return map;
  }, [reminders, viewMode, monthDates, weekDates, selectedDate]);

  const activeCustomRemindersCount = React.useMemo(
    () => reminders.filter((r) => r.enabled && !r.completed).length,
    [reminders]
  );

  const weekdayHeaders = React.useMemo(
    () => getWeekdayHeaders(settings.firstDayOfWeek, settings.dateFormat, settings.language),
    [settings.firstDayOfWeek, settings.dateFormat, settings.language]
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

  const handleToggleHolidayCountry = (country: HolidayCountry) => {
    const exists = activeHolidayCountries.includes(country);
    const next = exists
      ? activeHolidayCountries.filter((c) => c !== country)
      : ALL_HOLIDAY_COUNTRIES.filter((c) => c === country || activeHolidayCountries.includes(c));
    void updateAppSettings({ holidayCalendars: next });
  };

  const getCountryShortLabel = (country: HolidayCountry) => {
    if (country === 'ja') return t.calendar.countryShortJa;
    if (country === 'my') return t.calendar.countryShortMy;
    return t.calendar.countryShortEn;
  };

  const getCountryFullLabel = (country: HolidayCountry) => {
    if (country === 'ja') return t.calendar.countryJa;
    if (country === 'my') return t.calendar.countryMy;
    return t.calendar.countryEn;
  };

  const renderHolidaySurfaceClasses = (holiday: GlobalHoliday) =>
    holiday.kind === 'public'
      ? 'bg-rose-500/[0.09] text-rose-700 dark:bg-rose-500/[0.15] dark:text-rose-300'
      : 'bg-amber-500/[0.09] text-amber-800 dark:bg-amber-500/[0.13] dark:text-amber-300';

  const currentMonthPrefix = `${cursorYear}-${String(cursorMonth + 1).padStart(2, '0')}`;
  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];
  const selectedDayTasks = allTasksByDate.get(selectedDate) ?? [];
  const selectedDayHolidays = holidaysByDate.get(selectedDate) ?? [];
  const selectedDayReminders = remindersByDate.get(selectedDate) ?? [];

  const headerTitle =
    viewMode === 'month'
      ? formatMonthTitle(cursorYear, cursorMonth, settings.dateFormat, settings.language)
      : viewMode === 'week'
        ? `${formatShortDate(weekDates[0], settings.dateFormat, settings.language)} – ${formatShortDate(
            weekDates[6],
            settings.dateFormat,
            settings.language
          )}`
        : formatDisplayDate(selectedDate, settings.dateFormat, settings.timezone, settings.language);

  const viewModes: Array<{ id: CalendarMode; label: string }> = [
    { id: 'month', label: t.calendar.month },
    { id: 'week', label: t.calendar.week },
    { id: 'day', label: t.calendar.day },
  ];

  const hasCustomFilterState =
    categoryFilter !== 'all' || !showTasksOnCalendar || activeCustomRemindersCount > 0;

  return (
    <div className="space-y-4 pt-1">
      {/* Clean Decluttered Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-0.5">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <div className="inline-flex items-center rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#111318] p-0.5 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous period"
              className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleJumpToday}
              className="min-h-[34px] px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.06] rounded-lg cursor-pointer whitespace-nowrap"
            >
              {t.common.today}
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next period"
              className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums truncate">
            {headerTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* View Mode Switch */}
          <div className="inline-flex items-center rounded-xl bg-slate-200/70 p-0.5 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.07]">
            {viewModes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={cn(
                  'min-h-[32px] px-3 rounded-[10px] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                  viewMode === mode.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#1b1f29] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {/* Consolidated View & Filters Dropdown */}
          <div ref={filtersMenuRef} className="relative">
            <Button
              variant="outline"
              size="sm"
              aria-expanded={filtersOpen}
              aria-haspopup="true"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className="min-h-[36px]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span>{t.calendar.viewAndFilters}</span>
              {hasCustomFilterState ? (
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" aria-hidden="true" />
              ) : null}
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 text-slate-400 transition-transform duration-150',
                  filtersOpen && 'rotate-180'
                )}
              />
            </Button>

            {filtersOpen ? (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xl dark:border-white/[0.1] dark:bg-[#111318] z-40 space-y-4">
                {/* Global Holidays */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <Globe className="h-3.5 w-3.5 text-rose-500" />
                    <span>{t.calendar.holidayCalendarsLabel}</span>
                  </div>
                  <div
                    className="grid grid-cols-3 gap-1.5"
                    role="group"
                    aria-label={t.calendar.holidayCalendarsLabel}
                  >
                    {ALL_HOLIDAY_COUNTRIES.map((country) => {
                      const active = activeHolidayCountries.includes(country);
                      return (
                        <button
                          key={country}
                          type="button"
                          aria-pressed={active}
                          title={getCountryFullLabel(country)}
                          onClick={() => handleToggleHolidayCountry(country)}
                          className={cn(
                            'min-h-[32px] px-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                            active
                              ? 'border-rose-500/40 bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                              : 'border-slate-200/80 dark:border-white/[0.08] text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                          )}
                        >
                          {getCountryShortLabel(country)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Category Filter */}
                <div className="space-y-1.5 pt-3 border-t border-slate-200/70 dark:border-white/[0.07]">
                  <label
                    htmlFor="calendar-category-filter"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.eventDialog.category}
                  </label>
                  <Select
                    id="calendar-category-filter"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full min-h-[36px] text-xs"
                  >
                    <option value="all">{t.common.allCategories}</option>
                    {eventCategories.map((c) => (
                      <option key={c} value={c}>
                        {cat(c)}
                      </option>
                    ))}
                  </Select>
                </div>

                {/* Show Tasks Toggle */}
                <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07]">
                  <label className="flex items-center justify-between gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                    <span>{t.calendar.showTasks}</span>
                    <input
                      type="checkbox"
                      checked={showTasksOnCalendar}
                      onChange={(e) => setShowTasksOnCalendar(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                  </label>
                </div>

                {/* Custom Reminders Trigger */}
                <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07]">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFiltersOpen(false);
                      openRemindersModal();
                    }}
                    className="w-full justify-between"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Bell className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                      <span>{t.calendar.reminders}</span>
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                      {activeCustomRemindersCount}
                    </span>
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* MONTH VIEW: Split Studio Layout (Month Grid + Sticky Day Inspector) */}
      {viewMode === 'month' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <Card className="xl:col-span-8 2xl:col-span-9 overflow-hidden">
            {/* Weekday Header Row */}
            <div className="grid grid-cols-7 border-b border-slate-200/80 dark:border-white/[0.07] bg-slate-50/90 dark:bg-white/[0.02]">
              {weekdayHeaders.map((label, idx) => {
                const isSundayHeader =
                  settings.firstDayOfWeek === 'sunday' ? idx === 0 : idx === 6;
                const isSaturdayHeader =
                  settings.firstDayOfWeek === 'sunday' ? idx === 6 : idx === 5;
                return (
                  <div
                    key={`${label}-${idx}`}
                    className={cn(
                      'py-2.5 text-center text-[11px] font-semibold tracking-wide',
                      isSundayHeader
                        ? 'text-rose-600 dark:text-rose-400 bg-rose-50/70 dark:bg-rose-500/[0.05]'
                        : isSaturdayHeader
                          ? 'text-rose-500/90 dark:text-rose-400/85 bg-rose-50/40 dark:bg-rose-500/[0.03]'
                          : 'text-slate-500 dark:text-slate-400'
                    )}
                  >
                    {label}
                  </div>
                );
              })}
            </div>

            {/* 7-Column Calendar Grid */}
            <div className="grid grid-cols-7">
              {monthDates.map((dateStr) => {
                const isCurrentMonth = dateStr.startsWith(currentMonthPrefix);
                const isToday = dateStr === today;
                const isSelected = dateStr === selectedDate;
                const dow = getDayOfWeekYmd(dateStr);
                const isSunday = dow === 0;
                const isSaturday = dow === 6;
                const isWeekend = isSunday || isSaturday;
                const dayNumber = Number(dateStr.slice(8, 10));

                const dayEvents = eventsByDate.get(dateStr) ?? [];
                const dayTasks = tasksByDate.get(dateStr) ?? [];
                const dayHolidays = holidaysByDate.get(dateStr) ?? [];
                const dayReminders = remindersByDate.get(dateStr) ?? [];
                const hasPublicHoliday = dayHolidays.some((h) => h.kind === 'public');

                const maxVisibleHolidays =
                  dayEvents.length === 0 && dayTasks.length === 0 ? 2 : 1;
                const maxVisibleEvents = 2;
                const maxVisibleTasks = 2;
                const maxVisibleReminders = dayEvents.length === 0 && dayTasks.length === 0 ? 1 : 0;
                const visibleHolidays = dayHolidays.slice(0, maxVisibleHolidays);
                const visibleEvents = dayEvents.slice(0, maxVisibleEvents);
                const visibleTasks = dayTasks.slice(0, maxVisibleTasks);
                const visibleReminders = dayReminders.slice(0, maxVisibleReminders);
                const hiddenCount =
                  Math.max(0, dayHolidays.length - maxVisibleHolidays) +
                  Math.max(0, dayEvents.length - maxVisibleEvents) +
                  Math.max(0, dayTasks.length - maxVisibleTasks) +
                  Math.max(0, dayReminders.length - maxVisibleReminders);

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
                      'min-w-0 overflow-hidden min-h-[68px] md:min-h-[118px] border-r border-b border-slate-200/70 dark:border-white/[0.06] p-1.5 md:p-2 flex flex-col gap-1 text-left transition-colors cursor-pointer [&:nth-child(7n)]:border-r-0',
                      !isCurrentMonth
                        ? isWeekend
                          ? 'bg-rose-50/25 dark:bg-black/30'
                          : 'bg-slate-50/70 dark:bg-black/25'
                        : isSunday
                          ? 'bg-rose-50/60 hover:bg-rose-50/90 dark:bg-rose-500/[0.045] dark:hover:bg-rose-500/[0.075]'
                          : isSaturday
                            ? 'bg-rose-50/35 hover:bg-rose-50/65 dark:bg-rose-500/[0.028] dark:hover:bg-rose-500/[0.055]'
                            : 'hover:bg-slate-50/60 dark:hover:bg-white/[0.02]',
                      isSelected &&
                        'bg-blue-50/60 dark:bg-blue-500/[0.09] ring-2 ring-inset ring-blue-500/70'
                    )}
                  >
                    {/* Cell Day Number Row */}
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={cn(
                          'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium tabular-nums',
                          isToday
                            ? 'bg-blue-600 text-white font-semibold shadow-xs'
                            : hasPublicHoliday || isSunday
                              ? isCurrentMonth
                                ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                : 'text-rose-400/70 dark:text-rose-500/55 font-semibold'
                              : isSaturday
                                ? isCurrentMonth
                                  ? 'text-rose-500 dark:text-rose-400/90 font-semibold'
                                  : 'text-rose-400/60 dark:text-rose-500/45 font-medium'
                                : isCurrentMonth
                                  ? 'text-slate-800 dark:text-slate-200'
                                  : 'text-slate-400 dark:text-slate-600'
                        )}
                      >
                        {dayNumber}
                      </span>

                      {(dayEvents.length > 0 || dayTasks.length > 0 || dayHolidays.length > 0) && (
                        <span className="md:hidden text-[10px] font-mono-num text-slate-400">
                          {dayEvents.length + dayTasks.length + dayHolidays.length}
                        </span>
                      )}
                    </div>

                    {/* Mobile Dot Summary */}
                    <div className="flex md:hidden flex-wrap gap-1 mt-0.5">
                      {dayHolidays.slice(0, 2).map((holiday) => (
                        <span
                          key={holiday.id}
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            holiday.kind === 'public' ? 'bg-rose-500' : 'bg-amber-400'
                          )}
                        />
                      ))}
                      {dayEvents.slice(0, 3).map((item, idx) => (
                        <span
                          key={`${item.event.id}-${idx}`}
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: item.event.color }}
                        />
                      ))}
                      {dayTasks.length > 0 ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                      ) : null}
                    </div>

                    {/* Desktop / Tablet Day Box Items (Clean Tinted Strips) */}
                    <div className="hidden md:flex flex-col gap-1 min-w-0">
                      {visibleHolidays.map((holiday) => (
                        <div
                          key={holiday.id}
                          title={`${getCountryFullLabel(holiday.country)} · ${getHolidayLocalizedName(holiday, settings.language)}`}
                          className={cn(
                            'w-full rounded-md px-1.5 py-0.5 text-[10px] leading-tight truncate flex items-center gap-1 font-medium',
                            renderHolidaySurfaceClasses(holiday)
                          )}
                        >
                          <span className="shrink-0 font-bold opacity-85">
                            {getCountryShortLabel(holiday.country)}
                          </span>
                          <span className="truncate">
                            {getHolidayLocalizedName(holiday, settings.language)}
                          </span>
                        </div>
                      ))}

                      {visibleEvents.map(({ event }) => (
                        <button
                          key={`${event.id}-${dateStr}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditEvent(event);
                          }}
                          className="w-full text-left rounded-md px-1.5 py-0.5 text-[11px] leading-tight truncate flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 dark:bg-white/[0.06] dark:hover:bg-white/[0.11] text-slate-800 dark:text-slate-200 cursor-pointer"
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
                              'w-full min-w-0 overflow-hidden rounded-md px-1.5 py-0.5 text-[11px] leading-tight flex items-center gap-1.5 cursor-pointer transition-colors',
                              isDone
                                ? 'bg-slate-100/60 text-slate-400 dark:bg-white/[0.03] dark:text-slate-500'
                                : 'bg-blue-500/10 text-slate-900 hover:bg-blue-500/15 dark:bg-blue-500/15 dark:text-slate-100 dark:hover:bg-blue-500/22'
                            )}
                          >
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void toggleTaskCompletion(task.id);
                              }}
                              aria-label={task.title}
                              className={cn(
                                'h-3.5 w-3.5 rounded border flex items-center justify-center shrink-0 cursor-pointer',
                                isDone
                                  ? 'border-blue-600 bg-blue-600 text-white'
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

                      {visibleReminders.map((rem) => (
                        <button
                          key={rem.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openRemindersModal();
                          }}
                          className="w-full text-left rounded-md px-1.5 py-0.5 text-[11px] leading-tight truncate flex items-center gap-1 bg-amber-500/12 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 cursor-pointer"
                        >
                          <Bell className="h-2.5 w-2.5 shrink-0" />
                          <span className="truncate font-mono-num">
                            {rem.time} {rem.title}
                          </span>
                        </button>
                      ))}

                      {hiddenCount > 0 ? (
                        <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 px-1 tabular-nums">
                          +{hiddenCount} {t.calendar.moreSuffix}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Sticky Selected Day Inspector Panel */}
          <Card className="xl:col-span-4 2xl:col-span-3 xl:sticky xl:top-20">
            <CardHeader className="flex-col items-stretch gap-3 pb-4 border-b border-slate-200/70 dark:border-white/[0.07]">
              <div className="min-w-0">
                <CardTitle className="text-base">
                  {formatDisplayDate(
                    selectedDate,
                    settings.dateFormat,
                    settings.timezone,
                    settings.language
                  )}
                </CardTitle>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {selectedDayEvents.length} {t.calendar.eventsCount} · {selectedDayTasks.length}{' '}
                  {t.calendar.tasksCount}
                  {selectedDayReminders.length > 0
                    ? ` · ${selectedDayReminders.length} ${t.calendar.remindersCount}`
                    : ''}
                  {selectedDayHolidays.length > 0
                    ? ` · ${selectedDayHolidays.length} ${t.calendar.holidaysCount}`
                    : ''}
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => openNewEvent(selectedDate)}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.calendar.addEvent}</span>
              </Button>
            </CardHeader>
            <CardContent className="pt-4 space-y-5">
              {selectedDayHolidays.length > 0 ? (
                <div className="space-y-2 pb-4 border-b border-slate-200/70 dark:border-white/[0.07]">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5 text-rose-500" />
                    <span>{t.calendar.holidaysHeading}</span>
                  </h3>
                  <div className="space-y-2">
                    {selectedDayHolidays.map((holiday) => (
                      <div
                        key={holiday.id}
                        className={cn(
                          'rounded-xl px-3 py-2 flex items-center justify-between gap-2.5',
                          renderHolidaySurfaceClasses(holiday)
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">
                            {getHolidayLocalizedName(holiday, settings.language)}
                          </p>
                          <p className="text-[11px] opacity-80 truncate">
                            {getCountryFullLabel(holiday.country)} ·{' '}
                            {holiday.kind === 'public'
                              ? t.calendar.publicHoliday
                              : t.calendar.observance}
                          </p>
                        </div>
                        <span className="font-mono-num text-[11px] font-bold shrink-0">
                          {getCountryShortLabel(holiday.country)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Day Events */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  {t.calendar.eventsHeading}
                </h3>
                {selectedDayEvents.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
                    {t.calendar.noEventsDay}
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                    {selectedDayEvents.map(({ event }) => (
                      <li key={event.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openEditEvent(event)}
                          className="min-w-0 flex-1 text-left flex items-center justify-between gap-3 hover:opacity-80 cursor-pointer"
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
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {cat(event.category)}
                                {event.recurrence !== 'none'
                                  ? ` · ${t.recurrence[event.recurrence]}`
                                  : ''}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400 shrink-0">
                            {event.isAllDay
                              ? t.calendar.allDay
                              : `${event.startTime ?? ''}${event.endTime ? `–${event.endTime}` : ''}`}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile(
                              sanitizeIcsFilename(event.title, 'event'),
                              buildEventIcs(event)
                            )
                          }
                          title={t.calendar.exportPhoneIcs}
                          aria-label={`${t.calendar.exportPhoneIcs}: ${event.title}`}
                          className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-white/[0.06] dark:hover:text-blue-400 shrink-0 cursor-pointer"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Day Custom Reminders */}
              <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.07]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.calendar.remindersHeading}
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openQuickAdd('reminder')}
                      className="text-[11px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
                    >
                      + {t.common.add}
                    </button>
                    <button
                      type="button"
                      onClick={openRemindersModal}
                      className="text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {t.calendar.manageReminders}
                    </button>
                  </div>
                </div>
                {selectedDayReminders.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
                    {t.calendar.noRemindersDay}
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                    {selectedDayReminders.map((rem) => (
                      <li
                        key={rem.id}
                        className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5"
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => void toggleReminderCompleted(rem.id)}
                            aria-label={rem.title}
                            className={cn(
                              'mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 cursor-pointer',
                              rem.completed
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-300 dark:border-slate-600'
                            )}
                          >
                            {rem.completed ? <Check className="h-3 w-3" /> : null}
                          </button>
                          <button
                            type="button"
                            onClick={openRemindersModal}
                            className="min-w-0 flex-1 text-left cursor-pointer hover:opacity-80"
                          >
                            <p
                              className={cn(
                                'text-xs font-semibold truncate',
                                rem.completed
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-900 dark:text-slate-100'
                              )}
                            >
                              {rem.title} · <span className="font-mono-num">{rem.time}</span>
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                              {rem.message}
                            </p>
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile(
                              sanitizeIcsFilename(rem.title, 'reminder'),
                              buildReminderIcs(rem)
                            )
                          }
                          title={t.calendar.exportPhoneIcs}
                          aria-label={`${t.calendar.exportPhoneIcs}: ${rem.title}`}
                          className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-white/[0.06] dark:hover:text-blue-400 shrink-0 cursor-pointer"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Day Tasks */}
              <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.07]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.calendar.tasksHeading}
                  </h3>
                  <button
                    type="button"
                    onClick={() => openNewTask(selectedDate)}
                    className="text-[11px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
                  >
                    + {t.common.add}
                  </button>
                </div>
                {selectedDayTasks.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-1">
                    {t.calendar.noTasksDay}
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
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
                              aria-label={task.title}
                              className={cn(
                                'h-5 w-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer',
                                isDone
                                  ? 'border-blue-600 bg-blue-600 text-white'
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
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {cat(task.category)} · {t.priorities[task.priority]}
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
            const dow = getDayOfWeekYmd(dateStr);
            const isWeekend = dow === 0 || dow === 6;
            const dayEvents = eventsByDate.get(dateStr) ?? [];
            const dayTasks = tasksByDate.get(dateStr) ?? [];
            const dayHolidays = holidaysByDate.get(dateStr) ?? [];
            const hasPublicHoliday = dayHolidays.some((h) => h.kind === 'public');

            return (
              <Card
                key={dateStr}
                className={cn(
                  'min-w-0 overflow-hidden',
                  isWeekend && !isToday && 'bg-rose-50/40 dark:bg-rose-500/[0.03]',
                  isToday && 'ring-2 ring-blue-500/60'
                )}
              >
                <CardHeader className="px-3.5 pt-3.5 pb-2 border-b border-slate-200/70 dark:border-white/[0.06]">
                  <div>
                    <p
                      className={cn(
                        'text-xs font-semibold tabular-nums',
                        isToday
                          ? 'text-blue-600 dark:text-blue-400'
                          : hasPublicHoliday || isWeekend
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-800 dark:text-slate-200'
                      )}
                    >
                      {formatShortDate(dateStr, settings.dateFormat, settings.language)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewTask(dateStr)}
                    aria-label={t.calendar.addTask}
                    className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </CardHeader>
                <CardContent className="px-3.5 py-3 space-y-2">
                  {dayHolidays.map((holiday) => (
                    <div
                      key={holiday.id}
                      title={`${getCountryFullLabel(holiday.country)} · ${
                        holiday.kind === 'public' ? t.calendar.publicHoliday : t.calendar.observance
                      }`}
                      className={cn(
                        'rounded-lg px-2 py-1 text-[11px] leading-snug flex items-start gap-1.5',
                        renderHolidaySurfaceClasses(holiday)
                      )}
                    >
                      <span className="font-bold shrink-0">{getCountryShortLabel(holiday.country)}</span>
                      <span className="font-medium break-words">
                        {getHolidayLocalizedName(holiday, settings.language)}
                      </span>
                    </div>
                  ))}
                  {dayEvents.map(({ event }) => (
                    <button
                      key={`${event.id}-${dateStr}`}
                      type="button"
                      onClick={() => openEditEvent(event)}
                      className="w-full min-w-0 overflow-hidden text-left rounded-lg bg-slate-100/90 dark:bg-white/[0.05] px-2.5 py-1.5 text-xs hover:bg-slate-200/70 dark:hover:bg-white/[0.09] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: event.color }}
                        />
                        <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {event.title}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                        {event.isAllDay ? t.calendar.allDay : event.startTime ?? ''}
                      </p>
                    </button>
                  ))}

                  {dayTasks.map((task) => {
                    const isDone = task.status === 'completed';
                    return (
                      <div
                        key={task.id}
                        className="w-full min-w-0 overflow-hidden rounded-lg bg-blue-500/10 dark:bg-blue-500/12 px-2 py-1.5 flex items-center gap-2 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => void toggleTaskCompletion(task.id)}
                          className={cn(
                            'h-4 w-4 rounded border flex items-center justify-center shrink-0 cursor-pointer',
                            isDone
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-400 dark:border-slate-500'
                          )}
                        >
                          {isDone ? <Check className="h-3 w-3" /> : null}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditTask(task)}
                          className={cn(
                            'min-w-0 text-left truncate flex-1 cursor-pointer',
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

                  {dayHolidays.length === 0 && dayEvents.length === 0 && dayTasks.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-2">{t.calendar.openDay}</p>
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
              {t.calendar.dailyAgenda} —{' '}
              {formatDisplayDate(
                selectedDate,
                settings.dateFormat,
                settings.timezone,
                settings.language
              )}
            </CardTitle>
            <Button variant="primary" size="sm" onClick={() => openNewEvent(selectedDate)}>
              <Plus className="h-3.5 w-3.5" />
              <span>{t.calendar.addEvent}</span>
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {selectedDayHolidays.length > 0 ? (
              <div className="pb-4 border-b border-slate-200/80 dark:border-white/[0.07]">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-rose-500" />
                  <span>
                    {t.calendar.holidaysHeading} ({selectedDayHolidays.length})
                  </span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedDayHolidays.map((holiday) => (
                    <div
                      key={holiday.id}
                      className={cn(
                        'rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3',
                        renderHolidaySurfaceClasses(holiday)
                      )}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {getHolidayLocalizedName(holiday, settings.language)}
                        </p>
                        <p className="text-xs opacity-80 truncate">
                          {getCountryFullLabel(holiday.country)} ·{' '}
                          {holiday.kind === 'public'
                            ? t.calendar.publicHoliday
                            : t.calendar.observance}
                        </p>
                      </div>
                      <span className="font-mono-num text-xs font-bold shrink-0">
                        {getCountryShortLabel(holiday.country)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                {t.calendar.scheduledEvents} ({selectedDayEvents.length})
              </h3>
              {selectedDayEvents.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.calendar.noEventsDate}
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {selectedDayEvents.map(({ event }) => (
                    <li key={event.id} className="py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openEditEvent(event)}
                        className="min-w-0 flex-1 text-left flex items-center justify-between gap-4 cursor-pointer hover:opacity-85"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="h-3 w-3 rounded-full shrink-0"
                            style={{ backgroundColor: event.color }}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 break-words [overflow-wrap:anywhere]">
                              {event.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 break-words">
                              {cat(event.category)}
                              {event.notes ? ` · ${event.notes}` : ''}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300 shrink-0">
                          {event.isAllDay
                            ? t.calendar.allDay
                            : `${event.startTime ?? ''}${event.endTime ? ` – ${event.endTime}` : ''}`}
                        </span>
                      </button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          downloadIcsFile(
                            sanitizeIcsFilename(event.title, 'event'),
                            buildEventIcs(event)
                          )
                        }
                        className="min-h-[30px] px-2.5 py-1 text-[11px] shrink-0"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{t.calendar.exportPhoneIcs}</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.07]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.calendar.tasksHeading} ({selectedDayTasks.length})
                </h3>
                <button
                  type="button"
                  onClick={() => openNewTask(selectedDate)}
                  className="text-[11px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
                >
                  + {t.common.add}
                </button>
              </div>
              {selectedDayTasks.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t.calendar.noTasksDate}
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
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
                                ? 'border-blue-600 bg-blue-600 text-white'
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
                                'text-sm font-medium break-words [overflow-wrap:anywhere]',
                                isDone
                                  ? 'line-through text-slate-400'
                                  : 'text-slate-900 dark:text-slate-100'
                              )}
                            >
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {cat(task.category)} · {t.priorities[task.priority]}{' '}
                              {t.dashboard.prioritySuffix}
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
        language={settings.language}
      />

      <TaskDialog
        open={taskDialogOpen}
        onClose={() => setTaskDialogOpen(false)}
        defaultDate={selectedDate}
        events={events}
        editingTask={editingTask}
        language={settings.language}
      />
    </div>
  );
}
