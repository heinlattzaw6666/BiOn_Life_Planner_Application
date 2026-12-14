import * as React from 'react';
import { BookOpen, Check, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { db, deleteJournalEntry, saveJournalEntry, toggleJournalPin } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { getTranslations } from '@/src/lib/i18n';
import { cn, formatShortDate, getTodayDateString } from '@/src/lib/utils';
import type { AppSettings, JournalEntry } from '@/src/types/models';

interface JournalViewProps {
  settings: AppSettings;
}

type MoodValue = JournalEntry['mood'];

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function JournalView({ settings }: JournalViewProps) {
  const t = getTranslations(settings.language);
  const today = getTodayDateString(settings.timezone);

  const { data: entries = [], isLoading } = useLiveQuery<JournalEntry[]>(
    () => db.journalEntries.orderBy('date').reverse().toArray(),
    []
  );

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filterDate, setFilterDate] = React.useState('');
  const [showReflection, setShowReflection] = React.useState(true);

  // Editor form state
  const [date, setDate] = React.useState(today);
  const [title, setTitle] = React.useState('');
  const [content, setContent] = React.useState('');
  const [learned, setLearned] = React.useState('');
  const [improve, setImprove] = React.useState('');
  const [mood, setMood] = React.useState<MoodValue>('good');
  const [pinned, setPinned] = React.useState(false);

  const [isDirty, setIsDirty] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = React.useState(false);
  const [pendingNavAction, setPendingNavAction] = React.useState<
    { type: 'select'; entry: JournalEntry } | { type: 'new' } | null
  >(null);

  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  const sortedEntries = React.useMemo(() => {
    return entries.slice().sort((a, b) => {
      const aPinned = Boolean(a.pinned);
      const bPinned = Boolean(b.pinned);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;
      if (aPinned && bPinned && (a.pinnedAt ?? '') !== (b.pinnedAt ?? '')) {
        return (b.pinnedAt ?? '').localeCompare(a.pinnedAt ?? '');
      }
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [entries]);

  const filteredEntries = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedEntries.filter((entry) => {
      if (filterDate && entry.date !== filterDate) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q) ||
        entry.learned.toLowerCase().includes(q) ||
        entry.improve.toLowerCase().includes(q)
      );
    });
  }, [sortedEntries, searchQuery, filterDate]);

  const applyLoadEntry = (entry: JournalEntry) => {
    setSelectedId(entry.id);
    setDate(entry.date);
    setTitle(entry.title);
    setContent(entry.content);
    setLearned(entry.learned);
    setImprove(entry.improve);
    setMood(entry.mood);
    setPinned(Boolean(entry.pinned));
    setIsDirty(false);
    setErrorMessage(null);
    setSaveMessage(null);
  };

  const applyNewEntry = () => {
    setSelectedId(null);
    setDate(today);
    setTitle('');
    setContent('');
    setLearned('');
    setImprove('');
    setMood('good');
    setPinned(false);
    setIsDirty(false);
    setErrorMessage(null);
    setSaveMessage(null);
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: coarse)').matches) {
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 0);
    }
  };

  const loadEntryIntoEditor = (entry: JournalEntry) => {
    if (entry.id === selectedId) return;
    if (isDirty) {
      setPendingNavAction({ type: 'select', entry });
      return;
    }
    applyLoadEntry(entry);
  };

  const handleNewEntry = () => {
    if (isDirty) {
      setPendingNavAction({ type: 'new' });
      return;
    }
    applyNewEntry();
  };

  const handleSave = React.useCallback(async () => {
    const effectiveTitle = title.trim() || `${t.nav.journal.label} — ${date}`;
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const saved = await saveJournalEntry({
        id: selectedId ?? undefined,
        date,
        title: effectiveTitle,
        content,
        learned,
        improve,
        mood,
        pinned,
      });
      setSelectedId(saved.id);
      setTitle(saved.title);
      setPinned(Boolean(saved.pinned));
      setIsDirty(false);
      setSaveMessage(t.journal.savedLocally);
      window.setTimeout(() => setSaveMessage(null), 2500);
      return true;
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save entry');
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [selectedId, date, title, content, learned, improve, mood, pinned, t.nav.journal.label, t.journal.savedLocally]);

  const handleToggleEditorPin = async () => {
    if (selectedId) {
      const nextPinned = await toggleJournalPin(selectedId);
      setPinned(nextPinned);
    } else {
      setPinned((prev) => !prev);
      setIsDirty(true);
    }
  };

  const handleToggleListPin = async (entry: JournalEntry) => {
    const nextPinned = await toggleJournalPin(entry.id);
    if (entry.id === selectedId) {
      setPinned(nextPinned);
    }
  };

  const executePendingNavAction = () => {
    const action = pendingNavAction;
    setPendingNavAction(null);
    if (!action) return;
    if (action.type === 'select') {
      applyLoadEntry(action.entry);
    } else {
      applyNewEntry();
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    await deleteJournalEntry(selectedId);
    setConfirmDeleteOpen(false);
    applyNewEntry();
  };

  // Support Ctrl/Cmd + S inside Journal editor
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave]);

  const charCount = content.length;
  const wordCount = countWords(content);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.journal.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.journal.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleNewEntry}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.journal.newEntry}</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => void handleSave()}
            disabled={isSaving}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isSaving ? '...' : selectedId ? t.journal.updateEntry : t.journal.saveEntry}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Entry History, Search & Date Filter */}
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle>{t.journal.savedEntries} ({entries.length})</CardTitle>
            {filterDate ? (
              <button
                type="button"
                onClick={() => setFilterDate('')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                {t.journal.clearDate}
              </button>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.journal.searchPlaceholder}
                aria-label={t.journal.searchPlaceholder}
                className="pl-9"
              />
            </div>

            <div>
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                aria-label={t.journal.clearDate}
              />
            </div>

            {isLoading ? (
              <div className="space-y-2 py-2">
                <div className="h-14 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
                <div className="h-14 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="py-6 text-center">
                <BookOpen className="h-5 w-5 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {entries.length === 0
                    ? t.journal.emptyAll
                    : t.journal.emptyFiltered}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07] max-h-[520px] overflow-y-auto -mx-1 px-1">
                {filteredEntries.map((entry) => {
                  const active = entry.id === selectedId;
                  return (
                    <li
                      key={entry.id}
                      className={cn(
                        'flex items-start gap-1 rounded-xl my-0.5 transition-colors',
                        active
                          ? 'bg-blue-50 text-blue-950 dark:bg-blue-500/[0.12] dark:text-slate-100'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.05]',
                        entry.pinned &&
                          (active
                            ? 'border-l-2 border-l-amber-500'
                            : 'border-l-2 border-l-amber-500 bg-amber-500/[0.06] dark:bg-amber-400/[0.07]')
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => loadEntryIntoEditor(entry)}
                        className="flex-1 min-w-0 text-left py-3 pl-2.5 pr-1 cursor-pointer"
                      >
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {entry.pinned ? (
                            <Pin
                              className="inline-block h-3.5 w-3.5 mr-1.5 -mt-0.5 text-amber-500 dark:text-amber-400 fill-current"
                              aria-hidden="true"
                            />
                          ) : null}
                          {entry.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                          {formatShortDate(entry.date, settings.dateFormat, settings.language)} ·{' '}
                          {t.moods[entry.mood]} · {entry.content.length} {t.journal.charsSuffix}
                        </p>
                        {entry.content ? (
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                            {entry.content}
                          </p>
                        ) : null}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleListPin(entry)}
                        aria-label={`${entry.pinned ? t.common.unpin : t.common.pin} ${entry.title}`}
                        title={entry.pinned ? t.common.unpin : t.common.pin}
                        className={cn(
                          'mt-2 mr-1.5 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg shrink-0 cursor-pointer transition-colors',
                          entry.pinned
                            ? 'bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 dark:text-amber-400'
                            : 'text-slate-400 hover:bg-slate-200/70 hover:text-slate-900 dark:hover:bg-white/[0.08] dark:hover:text-slate-100'
                        )}
                      >
                        <Pin className={cn('h-3.5 w-3.5', entry.pinned && 'fill-current')} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Right Column: Long-Form Writing Surface */}
        <Card className="lg:col-span-8">
          <CardContent className="p-5 md:p-6 space-y-5">
            {errorMessage ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
                {errorMessage}
              </div>
            ) : null}

            {/* Title & Metadata Row */}
            <div className="space-y-3 border-b border-slate-200/80 dark:border-white/[0.08] pb-4">
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsDirty(true);
                }}
                placeholder={t.journal.titlePlaceholder}
                aria-label={t.journal.titlePlaceholder}
                className="w-full min-h-[44px] bg-transparent font-display text-xl md:text-2xl font-bold leading-normal tracking-tight text-slate-900 caret-blue-500 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-600"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-40">
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setIsDirty(true);
                      }}
                      aria-label={t.study.date}
                      className="min-h-[44px] text-base sm:text-xs"
                    />
                  </div>

                  <div className="w-40">
                    <Select
                      value={mood}
                      onChange={(e) => {
                        setMood(e.target.value as MoodValue);
                        setIsDirty(true);
                      }}
                      aria-label={t.journal.moodPrefix}
                      className="min-h-[44px] text-base sm:text-xs"
                    >
                      {(['great', 'good', 'neutral', 'tired', 'stressed'] as const).map((m) => (
                        <option key={m} value={m}>
                          {t.journal.moodPrefix} {t.moods[m]}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleToggleEditorPin()}
                    aria-pressed={pinned}
                    aria-label={pinned ? t.common.unpin : t.common.pin}
                    className={cn(
                      'min-h-[44px] sm:min-h-[38px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors',
                      pinned
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300'
                        : 'border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.06]'
                    )}
                  >
                    <Pin className={cn('h-3.5 w-3.5', pinned && 'fill-current')} />
                    <span>{pinned ? t.common.pinned : t.common.pin}</span>
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{wordCount} {t.journal.wordsSuffix}</span>
                  <span aria-hidden="true">·</span>
                  <span>{charCount.toLocaleString()} {t.journal.charsSuffix}</span>
                  {saveMessage ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        {saveMessage}
                      </span>
                    </>
                  ) : isDirty ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-600 dark:text-amber-400">{t.journal.unsaved}</span>
                    </>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Long-form Writing Editor */}
            <div>
              <Label htmlFor="journal-long-content" className="sr-only">
                {t.journal.title}
              </Label>
              <textarea
                ref={textareaRef}
                id="journal-long-content"
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setIsDirty(true);
                }}
                placeholder={t.journal.bodyPlaceholder}
                rows={16}
                className="w-full min-h-[360px] md:min-h-[440px] rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 text-base sm:text-[15px] leading-7 text-slate-900 caret-blue-500 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 dark:border-white/[0.08] dark:bg-[#0c0e12] dark:text-slate-100 dark:placeholder:text-slate-600 resize-y"
              />
            </div>

            {/* Structured Reflection Prompts */}
            <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => setShowReflection((prev) => !prev)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                {showReflection ? t.journal.hidePrompts : t.journal.showPrompts}
              </button>

              {showReflection ? (
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="journal-learned">{t.journal.learnedLabel}</Label>
                    <Textarea
                      id="journal-learned"
                      value={learned}
                      onChange={(e) => {
                        setLearned(e.target.value);
                        setIsDirty(true);
                      }}
                      placeholder={t.journal.learnedPlaceholder}
                      rows={4}
                    />
                  </div>
                  <div>
                    <Label htmlFor="journal-improve">{t.journal.improveLabel}</Label>
                    <Textarea
                      id="journal-improve"
                      value={improve}
                      onChange={(e) => {
                        setImprove(e.target.value);
                        setIsDirty(true);
                      }}
                      placeholder={t.journal.improvePlaceholder}
                      rows={4}
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer Actions */}
            <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div>
                {selectedId ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t.journal.deleteEntry}</span>
                  </Button>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {t.journal.shortcutTip}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleNewEntry}>
                  {t.journal.clearNew}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void handleSave()}
                  disabled={isSaving}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{isSaving ? '...' : selectedId ? t.journal.saveChanges : t.journal.saveEntry}</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        title={t.journal.deleteDialogTitle}
        description={t.journal.deleteDialogDesc}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setConfirmDeleteOpen(false)}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" onClick={() => void handleDelete()}>
            {t.journal.deleteEntry}
          </Button>
        </div>
      </Dialog>

      <Dialog
        open={!!pendingNavAction}
        onClose={() => setPendingNavAction(null)}
        title={t.journal.unsavedTitle}
        description={t.journal.unsavedDesc}
      >
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setPendingNavAction(null)}>
            {t.journal.keepEditing}
          </Button>
          <Button variant="danger" onClick={executePendingNavAction}>
            {t.journal.discardChanges}
          </Button>
          <Button
            variant="primary"
            onClick={async () => {
              const ok = await handleSave();
              if (ok) {
                executePendingNavAction();
              } else {
                setPendingNavAction(null);
              }
            }}
          >
            {t.journal.saveContinue}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
