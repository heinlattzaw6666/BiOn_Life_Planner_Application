import * as React from 'react';
import { BookOpen, Check, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { db, deleteJournalEntry, saveJournalEntry } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { cn, formatShortDate, getTodayDateString } from '@/src/lib/utils';
import type { AppSettings, JournalEntry } from '@/src/types/models';

interface JournalViewProps {
  settings: AppSettings;
}

type MoodValue = JournalEntry['mood'];

const MOOD_LABELS: Record<MoodValue, string> = {
  great: 'Great',
  good: 'Good',
  neutral: 'Neutral',
  tired: 'Tired',
  stressed: 'Stressed',
};

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function JournalView({ settings }: JournalViewProps) {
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
    setIsDirty(false);
    setErrorMessage(null);
    setSaveMessage(null);
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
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
    const effectiveTitle = title.trim() || `Journal — ${date}`;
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
      });
      setSelectedId(saved.id);
      setTitle(saved.title);
      setIsDirty(false);
      setSaveMessage('Saved locally');
      window.setTimeout(() => setSaveMessage(null), 2500);
      return true;
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save entry');
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [selectedId, date, title, content, learned, improve, mood]);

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
            Personal Journal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Long-form daily writing and reflection stored privately on this device
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleNewEntry}>
            <Plus className="h-3.5 w-3.5" />
            <span>New Entry</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => void handleSave()}
            disabled={isSaving}
          >
            <Check className="h-3.5 w-3.5" />
            <span>{isSaving ? 'Saving...' : selectedId ? 'Update Entry' : 'Save Entry'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Entry History, Search & Date Filter */}
        <Card className="lg:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle>Saved Entries ({entries.length})</CardTitle>
            {filterDate ? (
              <button
                type="button"
                onClick={() => setFilterDate('')}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Clear date
              </button>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search journal entries..."
                aria-label="Search journal entries"
                className="pl-9"
              />
            </div>

            <div>
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                aria-label="Filter entries by date"
              />
            </div>

            {isLoading ? (
              <div className="space-y-2 py-2">
                <div className="h-14 rounded-xl bg-slate-100 dark:bg-[#181c26] animate-pulse" />
                <div className="h-14 rounded-xl bg-slate-100 dark:bg-[#181c26] animate-pulse" />
              </div>
            ) : filteredEntries.length === 0 ? (
              <div className="py-6 text-center">
                <BookOpen className="h-5 w-5 text-slate-400 mx-auto mb-2" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {entries.length === 0
                    ? 'No journal entries yet. Start writing on the right.'
                    : 'No entries match your search or date filter.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-200/70 dark:divide-[#232836] max-h-[520px] overflow-y-auto -mx-1 px-1">
                {filteredEntries.map((entry) => {
                  const active = entry.id === selectedId;
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => loadEntryIntoEditor(entry)}
                        className={cn(
                          'w-full text-left py-3 px-2.5 rounded-xl my-0.5 transition-colors cursor-pointer',
                          active
                            ? 'bg-indigo-50 text-indigo-950 dark:bg-indigo-500/10 dark:text-slate-100'
                            : 'hover:bg-slate-50 dark:hover:bg-[#181c26]'
                        )}
                      >
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {entry.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                          {formatShortDate(entry.date, settings.dateFormat)} ·{' '}
                          {MOOD_LABELS[entry.mood]} · {entry.content.length} chars
                        </p>
                        {entry.content ? (
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                            {entry.content}
                          </p>
                        ) : null}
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
            <div className="space-y-3 border-b border-slate-200/80 dark:border-[#232836] pb-4">
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Entry title (or leave blank to use today's date)..."
                aria-label="Journal entry title"
                className="w-full bg-transparent font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-600"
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
                      aria-label="Entry date"
                      className="min-h-[36px] text-xs"
                    />
                  </div>

                  <div className="w-36">
                    <Select
                      value={mood}
                      onChange={(e) => {
                        setMood(e.target.value as MoodValue);
                        setIsDirty(true);
                      }}
                      aria-label="Mood"
                      className="min-h-[36px] text-xs"
                    >
                      <option value="great">Mood: Great</option>
                      <option value="good">Mood: Good</option>
                      <option value="neutral">Mood: Neutral</option>
                      <option value="tired">Mood: Tired</option>
                      <option value="stressed">Mood: Stressed</option>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{wordCount} words</span>
                  <span aria-hidden="true">·</span>
                  <span>{charCount.toLocaleString()} chars</span>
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
                      <span className="text-amber-600 dark:text-amber-400">Unsaved</span>
                    </>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Long-form Writing Editor */}
            <div>
              <Label htmlFor="journal-long-content" className="sr-only">
                Journal entry body
              </Label>
              <textarea
                ref={textareaRef}
                id="journal-long-content"
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="Write freely without limits — daily thoughts, study notes, events, ideas..."
                rows={16}
                className="w-full min-h-[360px] md:min-h-[440px] rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 text-[15px] leading-7 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 dark:border-[#232836] dark:bg-[#0b0d11] dark:text-slate-100 dark:placeholder:text-slate-600 resize-y"
              />
            </div>

            {/* Structured Reflection Prompts */}
            <div className="pt-2 border-t border-slate-200/80 dark:border-[#232836]">
              <button
                type="button"
                onClick={() => setShowReflection((prev) => !prev)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                {showReflection ? 'Hide daily reflection prompts' : 'Show daily reflection prompts'}
              </button>

              {showReflection ? (
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="journal-learned">What I learned today</Label>
                    <Textarea
                      id="journal-learned"
                      value={learned}
                      onChange={(e) => {
                        setLearned(e.target.value);
                        setIsDirty(true);
                      }}
                      placeholder="Key takeaways, concepts, or discoveries..."
                      rows={4}
                    />
                  </div>
                  <div>
                    <Label htmlFor="journal-improve">What I should improve</Label>
                    <Textarea
                      id="journal-improve"
                      value={improve}
                      onChange={(e) => {
                        setImprove(e.target.value);
                        setIsDirty(true);
                      }}
                      placeholder="Adjustments for tomorrow..."
                      rows={4}
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer Actions */}
            <div className="pt-3 border-t border-slate-200/80 dark:border-[#232836] flex flex-wrap items-center justify-between gap-3">
              <div>
                {selectedId ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Entry</span>
                  </Button>
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Tip: Press Ctrl/Cmd + S to save anytime
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleNewEntry}>
                  Clear / New
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void handleSave()}
                  disabled={isSaving}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{isSaving ? 'Saving...' : selectedId ? 'Save Changes' : 'Save Entry'}</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        title="Delete journal entry?"
        description="This permanently removes this entry from your local IndexedDB storage."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setConfirmDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => void handleDelete()}>
            Delete Entry
          </Button>
        </div>
      </Dialog>

      <Dialog
        open={!!pendingNavAction}
        onClose={() => setPendingNavAction(null)}
        title="Unsaved journal changes"
        description="You have unsaved edits in the current journal entry. Save before switching?"
      >
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setPendingNavAction(null)}>
            Keep Editing
          </Button>
          <Button variant="danger" onClick={executePendingNavAction}>
            Discard Changes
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
            Save &amp; Continue
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
