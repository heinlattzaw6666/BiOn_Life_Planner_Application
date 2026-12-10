import * as React from 'react';
import { createPortal } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Pause,
  Pencil,
  Play,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { FlipClockTimer } from '@/src/components/study/FlipClockTimer';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { Progress } from '@/src/components/ui/Progress';
import {
  createStudySession,
  createSubject,
  db,
  deleteStudySession,
  deleteSubject,
  updateSubject,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { getTranslations } from '@/src/lib/i18n';
import {
  cn,
  formatShortDate,
  getAddDaysDateString,
  getCurrentMonthPrefix,
  getTodayDateString,
} from '@/src/lib/utils';
import {
  studySessionInputSchema,
  subjectInputSchema,
  type StudySessionInput,
  type SubjectInput,
} from '@/src/lib/validation';
import type { AppSettings, StudySession, Subject } from '@/src/types/models';

interface StudyViewProps {
  settings: AppSettings;
}

const TIMER_STORAGE_KEY = 'mylife-active-study-timer-v1';

const SUBJECT_COLORS = [
  '#6366f1',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
];

interface PersistedTimerState {
  mode: 'timer' | 'pomodoro';
  subjectId: string;
  pomodoroMinutes: number;
  isRunning: boolean;
  accumulatedMs: number;
  startedAtMs: number | null;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  } catch {
    // Ignore audio context errors if blocked
  }
}

function loadPersistedTimer(): PersistedTimerState {
  try {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedTimerState;
      if (parsed && (parsed.mode === 'timer' || parsed.mode === 'pomodoro')) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default
  }
  return {
    mode: 'timer',
    subjectId: '',
    pomodoroMinutes: 25,
    isRunning: false,
    accumulatedMs: 0,
    startedAtMs: null,
  };
}

export function StudyView({ settings }: StudyViewProps) {
  const t = getTranslations(settings.language);
  const today = getTodayDateString(settings.timezone);
  const weekAgo = getAddDaysDateString(today, -6);
  const currentMonth = getCurrentMonthPrefix(settings.timezone);

  const { data: subjects = [] } = useLiveQuery<Subject[]>(
    () => db.subjects.filter((s) => !s.archived).toArray(),
    []
  );
  const { data: sessions = [], isLoading: sessionsLoading } = useLiveQuery<StudySession[]>(
    () => db.studySessions.toArray(),
    []
  );

  // Timer state
  const [timerState, setTimerState] = React.useState<PersistedTimerState>(loadPersistedTimer);
  const [nowMs, setNowMs] = React.useState<number>(() => Date.now());
  const [fullscreenTimer, setFullscreenTimer] = React.useState(false);

  // End Study Save/Delete dialog
  const [endDialogOpen, setEndDialogOpen] = React.useState(false);

  React.useEffect(() => {
    if (!fullscreenTimer) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !endDialogOpen) {
        setFullscreenTimer(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [fullscreenTimer, endDialogOpen]);
  const [endMinutes, setEndMinutes] = React.useState<number>(1);
  const [endSubjectId, setEndSubjectId] = React.useState<string>('');
  const [endNotes, setEndNotes] = React.useState<string>('');
  const [endError, setEndError] = React.useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = React.useState<string | null>(null);

  // Subject CRUD dialog
  const [subjectDialogOpen, setSubjectDialogOpen] = React.useState(false);
  const [editingSubject, setEditingSubject] = React.useState<Subject | null>(null);
  const [deletingSubject, setDeletingSubject] = React.useState<Subject | null>(null);
  const [subjectError, setSubjectError] = React.useState<string | null>(null);

  // Manual study session dialog
  const [manualDialogOpen, setManualDialogOpen] = React.useState(false);
  const [manualError, setManualError] = React.useState<string | null>(null);

  // Filter history
  const [historySubjectFilter, setHistorySubjectFilter] = React.useState<string>('all');

  const chimePlayedRef = React.useRef(false);

  // Sync timer state to localStorage
  React.useEffect(() => {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timerState));
    } catch {
      // Ignore storage quota errors
    }
  }, [timerState]);

  // Sync subject selection when subjects load, change, or get cleared
  React.useEffect(() => {
    if (subjects.length === 0) {
      if (timerState.subjectId !== '') {
        setTimerState((prev) => ({ ...prev, subjectId: '' }));
      }
      return;
    }
    if (!subjects.some((s) => s.id === timerState.subjectId)) {
      setTimerState((prev) => ({ ...prev, subjectId: subjects[0].id }));
    }
  }, [subjects, timerState.subjectId]);

  // Live 250ms tick while running
  React.useEffect(() => {
    if (!timerState.isRunning) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [timerState.isRunning]);

  const elapsedMs =
    timerState.accumulatedMs +
    (timerState.isRunning && timerState.startedAtMs ? Math.max(0, nowMs - timerState.startedAtMs) : 0);
  const elapsedSeconds = Math.floor(elapsedMs / 1000);

  const targetSeconds = timerState.pomodoroMinutes * 60;
  const displaySeconds =
    timerState.mode === 'pomodoro' ? Math.max(0, targetSeconds - elapsedSeconds) : elapsedSeconds;

  // Chime once when Pomodoro finishes
  React.useEffect(() => {
    if (
      timerState.mode === 'pomodoro' &&
      timerState.isRunning &&
      elapsedSeconds >= targetSeconds &&
      !chimePlayedRef.current
    ) {
      chimePlayedRef.current = true;
      playGentleChime();
      setTimerState((prev) => ({
        ...prev,
        isRunning: false,
        accumulatedMs: targetSeconds * 1000,
        startedAtMs: null,
      }));
    }
  }, [timerState.mode, timerState.isRunning, elapsedSeconds, targetSeconds]);

  const isPomodoroComplete =
    timerState.mode === 'pomodoro' && elapsedSeconds >= targetSeconds && !timerState.isRunning;

  const hasSessionTime = elapsedSeconds > 0 || timerState.isRunning;

  const handleStartTimer = () => {
    chimePlayedRef.current = false;
    setNowMs(Date.now());
    setTimerState((prev) => {
      const targetMs = prev.pomodoroMinutes * 60 * 1000;
      const shouldReset = prev.mode === 'pomodoro' && prev.accumulatedMs >= targetMs;
      return {
        ...prev,
        isRunning: true,
        accumulatedMs: shouldReset ? 0 : prev.accumulatedMs,
        startedAtMs: Date.now(),
      };
    });
  };

  const handlePauseTimer = () => {
    const currentNow = Date.now();
    setTimerState((prev) => {
      const added = prev.isRunning && prev.startedAtMs ? Math.max(0, currentNow - prev.startedAtMs) : 0;
      return {
        ...prev,
        isRunning: false,
        accumulatedMs: prev.accumulatedMs + added,
        startedAtMs: null,
      };
    });
  };

  const handleOpenEndStudy = () => {
    const currentNow = Date.now();
    let totalMs = timerState.accumulatedMs;
    if (timerState.isRunning && timerState.startedAtMs) {
      totalMs += Math.max(0, currentNow - timerState.startedAtMs);
      setTimerState((prev) => ({
        ...prev,
        isRunning: false,
        accumulatedMs: totalMs,
        startedAtMs: null,
      }));
    }
    const mins = Math.max(1, Math.round(totalMs / 60000));
    setEndMinutes(mins);
    setEndSubjectId(timerState.subjectId || subjects[0]?.id || '');
    setEndNotes('');
    setEndError(null);
    setFullscreenTimer(false);
    setEndDialogOpen(true);
  };

  const resetTimer = () => {
    chimePlayedRef.current = false;
    setTimerState((prev) => ({
      ...prev,
      isRunning: false,
      accumulatedMs: 0,
      startedAtMs: null,
    }));
  };

  const handleSaveEndedSession = async () => {
    if (!endSubjectId) {
      setEndError(t.study.needSubjectError);
      return;
    }
    try {
      setEndError(null);
      await createStudySession({
        subjectId: endSubjectId,
        date: today,
        durationMinutes: Math.max(1, endMinutes),
        mode: timerState.mode,
        notes: endNotes.trim() || undefined,
      });
      resetTimer();
      setEndDialogOpen(false);
      setStatusFeedback(`${t.study.savedPrefix} ${endMinutes} ${t.study.savedSuffix}`.trim());
      window.setTimeout(() => setStatusFeedback(null), 3000);
    } catch (err) {
      setEndError(err instanceof Error ? err.message : 'Failed to save session');
    }
  };

  const handleDiscardEndedSession = () => {
    resetTimer();
    setEndDialogOpen(false);
    setStatusFeedback(t.study.discardedMsg);
    window.setTimeout(() => setStatusFeedback(null), 2500);
  };

  // Forms
  const subjectForm = useForm<SubjectInput>({
    resolver: zodResolver(subjectInputSchema),
    defaultValues: { name: '', color: SUBJECT_COLORS[0], targetHours: 20 },
  });

  const manualForm = useForm<StudySessionInput>({
    resolver: zodResolver(studySessionInputSchema),
    defaultValues: {
      subjectId: subjects[0]?.id ?? '',
      date: today,
      durationMinutes: 45,
      mode: 'manual',
      notes: '',
    },
  });

  const openNewSubject = () => {
    setEditingSubject(null);
    setSubjectError(null);
    subjectForm.reset({
      name: '',
      color: SUBJECT_COLORS[subjects.length % SUBJECT_COLORS.length],
      targetHours: 20,
    });
    setSubjectDialogOpen(true);
  };

  const openEditSubject = (sub: Subject) => {
    setEditingSubject(sub);
    setSubjectError(null);
    subjectForm.reset({
      name: sub.name,
      color: sub.color,
      targetHours: sub.targetHours,
    });
    setSubjectDialogOpen(true);
  };

  const handleSaveSubject = subjectForm.handleSubmit(async (values) => {
    try {
      setSubjectError(null);
      if (editingSubject) {
        await updateSubject(editingSubject.id, values);
      } else {
        const created = await createSubject(values);
        setTimerState((prev) => ({ ...prev, subjectId: created.id }));
      }
      setSubjectDialogOpen(false);
    } catch (err) {
      setSubjectError(err instanceof Error ? err.message : 'Failed to save subject');
    }
  });

  const openManualEntry = () => {
    setManualError(null);
    manualForm.reset({
      subjectId: timerState.subjectId || subjects[0]?.id || '',
      date: today,
      durationMinutes: 45,
      mode: 'manual',
      notes: '',
    });
    setManualDialogOpen(true);
  };

  const handleSaveManual = manualForm.handleSubmit(async (values) => {
    try {
      setManualError(null);
      await createStudySession(values);
      setManualDialogOpen(false);
    } catch (err) {
      setManualError(err instanceof Error ? err.message : 'Failed to log session');
    }
  });

  // Quick starter subject creator
  const handleQuickCreatePresetSubject = async (name: string, color: string) => {
    const created = await createSubject({ name, color, targetHours: 30 });
    setTimerState((prev) => ({ ...prev, subjectId: created.id }));
  };

  // Stats calculations
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
  const weekMinutes = sessions
    .filter((s) => s.date >= weekAgo && s.date <= today)
    .reduce((sum, s) => sum + s.durationMinutes, 0);
  const monthMinutes = sessions
    .filter((s) => s.date.startsWith(currentMonth))
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  const subjectMap = React.useMemo(() => {
    const m = new Map<string, Subject>();
    for (const s of subjects) m.set(s.id, s);
    return m;
  }, [subjects]);

  const minutesBySubject = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const sess of sessions) {
      m.set(sess.subjectId, (m.get(sess.subjectId) ?? 0) + sess.durationMinutes);
    }
    return m;
  }, [sessions]);

  const filteredSessions = React.useMemo(() => {
    return sessions
      .filter((s) => historySubjectFilter === 'all' || s.subjectId === historySubjectFilter)
      .slice()
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [sessions, historySubjectFilter]);

  const activeSubject = subjectMap.get(timerState.subjectId);

  const formattedElapsedSummary = `${Math.floor(elapsedSeconds / 3600)}h ${Math.floor(
    (elapsedSeconds % 3600) / 60
  )}m ${elapsedSeconds % 60}s`;

  const timerControls = (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {!timerState.isRunning ? (
        isPomodoroComplete ? null : (
          <Button size="lg" onClick={handleStartTimer}>
            <Play className="h-4 w-4" />
            <span>{elapsedSeconds > 0 ? t.study.resumeTimer : t.study.startTimer}</span>
          </Button>
        )
      ) : (
        <Button variant="secondary" size="lg" onClick={handlePauseTimer}>
          <Pause className="h-4 w-4" />
          <span>{t.study.pause}</span>
        </Button>
      )}

      {hasSessionTime ? (
        <Button
          variant={isPomodoroComplete ? 'primary' : 'danger'}
          size="lg"
          onClick={handleOpenEndStudy}
        >
          <Square className="h-4 w-4" />
          <span>{isPomodoroComplete ? t.study.pomodoroCompleteBtn : t.study.endStudy}</span>
        </Button>
      ) : null}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.study.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.study.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={openNewSubject}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.study.addSubject}</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={openManualEntry}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.study.logManually}</span>
          </Button>
        </div>
      </div>

      {statusFeedback ? (
        <div
          role="status"
          className="rounded-xl border border-blue-500/25 bg-blue-500/[0.08] px-4 py-2.5 text-xs font-medium text-blue-700 dark:text-blue-300"
        >
          {statusFeedback}
        </div>
      ) : null}

      {/* Top Row: Flip Clock Timer Panel + KPI Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Timer Panel (7 cols) */}
        <Card className="lg:col-span-7 min-w-0">
          <CardContent className="p-5 space-y-4">
            {/* Timer Mode & Subject Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 dark:bg-white/[0.05]">
                <button
                  type="button"
                  disabled={hasSessionTime}
                  onClick={() =>
                    setTimerState((prev) => ({ ...prev, mode: 'timer' }))
                  }
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50',
                    timerState.mode === 'timer'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#191d26] dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  )}
                >
                  {t.study.stopwatch}
                </button>
                <button
                  type="button"
                  disabled={hasSessionTime}
                  onClick={() =>
                    setTimerState((prev) => ({ ...prev, mode: 'pomodoro' }))
                  }
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50',
                    timerState.mode === 'pomodoro'
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-[#191d26] dark:text-slate-100'
                      : 'text-slate-600 dark:text-slate-400'
                  )}
                >
                  {t.study.pomodoro}
                </button>
              </div>

              <div className="flex items-center gap-2 min-w-0">
                <Select
                  value={timerState.subjectId}
                  onChange={(e) =>
                    setTimerState((prev) => ({ ...prev, subjectId: e.target.value }))
                  }
                  aria-label={t.study.subject}
                  className="w-48 min-h-[36px] text-xs"
                >
                  {subjects.length === 0 ? (
                    <option value="">{t.study.noSubjectsOption}</option>
                  ) : (
                    subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))
                  )}
                </Select>
              </div>
            </div>

            {/* Pomodoro Duration Presets */}
            {timerState.mode === 'pomodoro' ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">{t.study.durationLabel}</span>
                {[25, 50, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    disabled={hasSessionTime}
                    onClick={() =>
                      setTimerState((prev) => ({ ...prev, pomodoroMinutes: mins }))
                    }
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-xs font-mono-num font-medium border transition-colors cursor-pointer disabled:opacity-50',
                      timerState.pomodoroMinutes === mins
                        ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-300'
                        : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400'
                    )}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            ) : null}

            {/* Live Flip Clock right inside the Study panel */}
            <FlipClockTimer
              totalSeconds={displaySeconds}
              isRunning={timerState.isRunning}
              language={settings.language}
              label={
                activeSubject
                  ? `${activeSubject.name} · ${
                      timerState.mode === 'pomodoro'
                        ? `${t.study.pomodoro} (${timerState.pomodoroMinutes}m)`
                        : t.study.stopwatch
                    }`
                  : timerState.mode === 'pomodoro'
                    ? `${t.study.pomodoro} (${timerState.pomodoroMinutes}m)`
                    : t.study.stopwatch
              }
              onToggleFullscreen={() => setFullscreenTimer(true)}
            />

            {timerControls}
          </CardContent>
        </Card>

        {/* Summary Stats & Subjects (5 cols) */}
        <div className="lg:col-span-5 min-w-0 w-full flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3 w-full min-w-0">
            <Card className="min-w-0">
              <CardContent className="p-4">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {t.study.thisWeek}
                </p>
                <p className="mt-1 font-mono-num text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {(weekMinutes / 60).toFixed(1)}h
                </p>
              </CardContent>
            </Card>
            <Card className="min-w-0">
              <CardContent className="p-4">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {t.study.thisMonth}
                </p>
                <p className="mt-1 font-mono-num text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {(monthMinutes / 60).toFixed(1)}h
                </p>
              </CardContent>
            </Card>
            <Card className="min-w-0">
              <CardContent className="p-4">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {t.study.allTime}
                </p>
                <p className="mt-1 font-mono-num text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {(totalMinutes / 60).toFixed(1)}h
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="flex-1 w-full min-w-0">
            <CardHeader className="pb-3">
              <CardTitle>{t.study.subjectsTitle} ({subjects.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {subjects.length === 0 ? (
                <div className="space-y-3 py-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.study.emptySubjectsHint}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: 'JLPT N1', color: '#6366f1' },
                      { name: 'Programming', color: '#3b82f6' },
                      { name: 'Cybersecurity', color: '#10b981' },
                      { name: 'GUGA AI Passport', color: '#f59e0b' },
                    ].map((preset) => (
                      <Button
                        key={preset.name}
                        variant="outline"
                        size="sm"
                        onClick={() => void handleQuickCreatePresetSubject(preset.name, preset.color)}
                      >
                        <Plus className="h-3 w-3" />
                        <span>{preset.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
                  {subjects.map((sub) => {
                    const loggedMins = minutesBySubject.get(sub.id) ?? 0;
                    const loggedHours = loggedMins / 60;
                    const pct =
                      sub.targetHours > 0
                        ? Math.min(100, Math.round((loggedHours / sub.targetHours) * 100))
                        : 0;
                    return (
                      <li key={sub.id} className="py-3 first:pt-1 last:pb-1 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: sub.color }}
                            />
                            <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                              {sub.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="font-mono-num text-xs text-slate-500 dark:text-slate-400 mr-1">
                              {loggedHours.toFixed(1)}h / {sub.targetHours}h
                            </span>
                            <button
                              type="button"
                              onClick={() => openEditSubject(sub)}
                              aria-label={`Edit ${sub.name}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingSubject(sub)}
                              aria-label={`Delete ${sub.name}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <Progress value={pct} label={`${sub.name} progress`} />
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Study Session History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>{t.study.studyHistory} ({filteredSessions.length})</CardTitle>
          <Select
            value={historySubjectFilter}
            onChange={(e) => setHistorySubjectFilter(e.target.value)}
            aria-label={t.study.studyHistory}
            className="w-44 min-h-[36px] text-xs"
          >
            <option value="all">{t.study.allSubjects}</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </Select>
        </CardHeader>
        <CardContent>
          {sessionsLoading ? (
            <div className="space-y-2 py-2">
              <div className="h-12 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
            </div>
          ) : filteredSessions.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.study.emptySessions}
            </p>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
              {filteredSessions.map((sess) => {
                const sub = subjectMap.get(sess.subjectId);
                return (
                  <li
                    key={sess.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sub?.color ?? '#6366f1' }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {sub?.name ?? t.study.deletedSubject}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                          {formatShortDate(sess.date, settings.dateFormat, settings.language)} · {t.studyModes[sess.mode]}
                          {sess.notes ? ` · ${sess.notes}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-num text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {sess.durationMinutes} {t.study.minSuffix}
                      </span>
                      <button
                        type="button"
                        onClick={() => void deleteStudySession(sess.id)}
                        aria-label={t.common.delete}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Fullscreen Focus Flip-Clock Overlay (Portaled to body for true viewport lock) */}
      {fullscreenTimer && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-50 overflow-hidden bg-zinc-950 flex flex-col items-center justify-center min-h-[100dvh] px-4"
              role="dialog"
              aria-modal="true"
              aria-label={t.study.focusMode}
            >
              <div className="w-full max-w-3xl flex flex-col items-center gap-6">
                <div className="w-full">
                  <FlipClockTimer
                    totalSeconds={displaySeconds}
                    isRunning={timerState.isRunning}
                    fullscreen
                    language={settings.language}
                    label={
                      activeSubject
                        ? `${activeSubject.name} · ${t.study.focusMode}`
                        : t.study.focusMode
                    }
                    onToggleFullscreen={() => setFullscreenTimer(false)}
                  />
                </div>
                {timerControls}
              </div>
            </div>,
            document.body
          )
        : null}

      {/* End Study: Save or Delete Confirmation Dialog */}
      <Dialog
        open={endDialogOpen}
        onClose={() => setEndDialogOpen(false)}
        title={t.study.endDialogTitle}
        description={`${t.study.endDialogDescPrefix} ${formattedElapsedSummary}. ${t.study.endDialogDescSuffix}`}
      >
        <div className="space-y-4">
          {endError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {endError}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="end-study-subject">{t.study.subject}</Label>
              <Select
                id="end-study-subject"
                value={endSubjectId}
                onChange={(e) => setEndSubjectId(e.target.value)}
              >
                {subjects.length === 0 ? (
                  <option value="">{t.study.createSubjectFirst}</option>
                ) : (
                  subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))
                )}
              </Select>
            </div>
            <div>
              <Label htmlFor="end-study-mins">{t.study.minutesToSave}</Label>
              <Input
                id="end-study-mins"
                type="number"
                min={1}
                max={1440}
                className="font-mono-num"
                value={endMinutes}
                onChange={(e) => setEndMinutes(Math.max(1, Number(e.target.value) || 1))}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="end-study-notes">{t.study.sessionNotesOptional}</Label>
            <Textarea
              id="end-study-notes"
              value={endNotes}
              onChange={(e) => setEndNotes(e.target.value)}
              placeholder={t.study.sessionNotesPlaceholder}
              rows={2}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
            <Button variant="danger" size="sm" onClick={handleDiscardEndedSession}>
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.study.deleteDiscard}</span>
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEndDialogOpen(false)}>
                {t.study.keepStudying}
              </Button>
              <Button variant="primary" size="sm" onClick={() => void handleSaveEndedSession()}>
                {t.study.saveSession}
              </Button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Subject Create / Edit Dialog */}
      <Dialog
        open={subjectDialogOpen}
        onClose={() => setSubjectDialogOpen(false)}
        title={editingSubject ? t.study.editSubjectTitle : t.study.newSubjectTitle}
      >
        <form onSubmit={handleSaveSubject} className="space-y-3.5">
          {subjectError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {subjectError}
            </div>
          ) : null}

          <div>
            <Label htmlFor="sub-name">{t.study.subjectName}</Label>
            <Input
              id="sub-name"
              placeholder={t.study.subjectPlaceholder}
              {...subjectForm.register('name')}
              autoFocus
            />
            {subjectForm.formState.errors.name ? (
              <p className="mt-1 text-xs text-red-500">
                {subjectForm.formState.errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="sub-target">{t.study.targetHours}</Label>
              <Input
                id="sub-target"
                type="number"
                min={1}
                max={2000}
                className="font-mono-num"
                {...subjectForm.register('targetHours', { valueAsNumber: true })}
              />
            </div>

            <div>
              <Label>{t.study.color}</Label>
              <div className="flex items-center gap-2 min-h-[38px]">
                {SUBJECT_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => subjectForm.setValue('color', col)}
                    aria-label={`${t.study.color} ${col}`}
                    className={cn(
                      'h-6 w-6 rounded-full cursor-pointer transition-transform',
                      subjectForm.watch('color') === col &&
                        'ring-2 ring-offset-2 ring-blue-500 dark:ring-offset-[#111318] scale-110'
                    )}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setSubjectDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit">
              {editingSubject ? t.common.saveChanges : t.study.createSubject}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Manual Study Session Dialog */}
      <Dialog
        open={manualDialogOpen}
        onClose={() => setManualDialogOpen(false)}
        title={t.study.manualTitle}
      >
        <form onSubmit={handleSaveManual} className="space-y-3.5">
          {manualError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {manualError}
            </div>
          ) : null}

          <div>
            <Label htmlFor="man-subject">{t.study.subject}</Label>
            <Select id="man-subject" {...manualForm.register('subjectId')}>
              {subjects.length === 0 ? (
                <option value="">{t.study.pleaseCreateSubject}</option>
              ) : (
                subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))
              )}
            </Select>
            {manualForm.formState.errors.subjectId ? (
              <p className="mt-1 text-xs text-red-500">
                {manualForm.formState.errors.subjectId.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="man-date">{t.study.date}</Label>
              <Input id="man-date" type="date" {...manualForm.register('date')} />
            </div>
            <div>
              <Label htmlFor="man-mins">{t.study.durationMinutes}</Label>
              <Input
                id="man-mins"
                type="number"
                min={1}
                max={1440}
                className="font-mono-num"
                {...manualForm.register('durationMinutes', { valueAsNumber: true })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="man-notes">{t.study.notesOptional}</Label>
            <Textarea id="man-notes" rows={2} {...manualForm.register('notes')} />
          </div>

            <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setManualDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit">{t.study.saveSession}</Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Subject Confirmation */}
      <Dialog
        open={!!deletingSubject}
        onClose={() => setDeletingSubject(null)}
        title={t.study.deleteSubjectTitle}
        description={
          deletingSubject
            ? `${t.study.deleteSubjectDescPrefix} "${deletingSubject.name}" ${t.study.deleteSubjectDescSuffix}`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingSubject(null)}>
            {t.common.cancel}
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              if (deletingSubject) {
                await deleteSubject(deletingSubject.id);
              }
              setDeletingSubject(null);
            }}
          >
            {t.study.deleteSubjectConfirm}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
