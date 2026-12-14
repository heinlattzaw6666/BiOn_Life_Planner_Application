import * as React from 'react';
import { Calendar, Check, Pencil, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { TaskDialog } from '@/src/components/shared/TaskDialog';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Select } from '@/src/components/ui/FormControls';
import { db, deleteTask, toggleTaskCompletion, toggleTaskPin } from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { getMergedCategories } from '@/src/lib/categories';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import { cn, formatShortDate, getTodayDateString } from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type { AppSettings, CalendarEvent, TaskItem, TaskPriority } from '@/src/types/models';

interface TasksViewProps {
  settings: AppSettings;
}

type QueueTab = 'today' | 'inbox' | 'upcoming' | 'completed' | 'all';
type SortMode = 'priority' | 'dueDate' | 'newest';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function TasksView({ settings }: TasksViewProps) {
  const today = getTodayDateString(settings.timezone);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const t = getTranslations(settings.language);
  const cat = (val: string) => translateCategory(settings.language, val);

  const [queueTab, setQueueTab] = React.useState<QueueTab>('today');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('all');
  const [priorityFilter, setPriorityFilter] = React.useState('all');
  const [sortMode, setSortMode] = React.useState<SortMode>('priority');

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItem | null>(null);
  const [deletingTask, setDeletingTask] = React.useState<TaskItem | null>(null);

  const { data: tasks = [], isLoading } = useLiveQuery<TaskItem[]>(() => db.tasks.toArray(), []);
  const { data: events = [] } = useLiveQuery<CalendarEvent[]>(() => db.events.toArray(), []);

  const taskCategoryOptions = React.useMemo(
    () =>
      getMergedCategories(
        'task',
        settings.customCategories,
        tasks.map((item) => item.category)
      ),
    [settings.customCategories, tasks]
  );

  const eventMap = React.useMemo(() => {
    const map = new Map<string, CalendarEvent>();
    for (const ev of events) {
      map.set(ev.id, ev);
    }
    return map;
  }, [events]);

  const counts = React.useMemo(() => {
    return {
      today: tasks.filter(
        (t) => t.status !== 'completed' && (t.status === 'today' || t.dueDate === today)
      ).length,
      inbox: tasks.filter((t) => t.status === 'inbox').length,
      upcoming: tasks.filter(
        (t) =>
          t.status !== 'completed' &&
          (t.status === 'upcoming' || (t.dueDate && t.dueDate > today))
      ).length,
      completed: tasks.filter((t) => t.status === 'completed').length,
      all: tasks.length,
    };
  }, [tasks, today]);

  const filteredTasks = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (queueTab === 'today') {
          if (t.status === 'completed') return false;
          if (t.status !== 'today' && t.dueDate !== today) return false;
        } else if (queueTab === 'inbox') {
          if (t.status !== 'inbox') return false;
        } else if (queueTab === 'upcoming') {
          if (t.status === 'completed') return false;
          if (t.status !== 'upcoming' && !(t.dueDate && t.dueDate > today)) return false;
        } else if (queueTab === 'completed') {
          if (t.status !== 'completed') return false;
        }

        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;

        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          (t.description ?? '').toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;

        const aPinned = Boolean(a.pinned);
        const bPinned = Boolean(b.pinned);
        if (aPinned !== bPinned) return aPinned ? -1 : 1;
        if (aPinned && bPinned && (a.pinnedAt ?? '') !== (b.pinnedAt ?? '')) {
          return (b.pinnedAt ?? '').localeCompare(a.pinnedAt ?? '');
        }

        if (sortMode === 'priority') {
          const pDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
          if (pDiff !== 0) return pDiff;
          return (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99');
        }
        if (sortMode === 'dueDate') {
          return (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99');
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [tasks, queueTab, today, categoryFilter, priorityFilter, searchQuery, sortMode]);

  const openNewTask = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  const openEditTask = (task: TaskItem) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    await deleteTask(deletingTask.id);
    setDeletingTask(null);
  };

  const defaultQueueForNew: TaskItem['status'] =
    queueTab === 'inbox' ? 'inbox' : queueTab === 'upcoming' ? 'upcoming' : 'today';

  const queueTabs: Array<{ id: QueueTab; label: string }> = [
    { id: 'today', label: t.tasks.tabToday },
    { id: 'inbox', label: t.tasks.tabInbox },
    { id: 'upcoming', label: t.tasks.tabUpcoming },
    { id: 'completed', label: t.tasks.tabCompleted },
    { id: 'all', label: t.tasks.tabAll },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t.tasks.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.tasks.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setActiveModule('calendar')}>
            <Calendar className="h-3.5 w-3.5" />
            <span>{t.tasks.viewCalendar}</span>
          </Button>
          <Button variant="primary" size="sm" onClick={openNewTask}>
            <Plus className="h-3.5 w-3.5" />
            <span>{t.tasks.newTask}</span>
          </Button>
        </div>
      </div>

      {/* Queue Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 dark:bg-[#111318] border border-slate-200/80 dark:border-white/[0.08] w-full sm:w-fit max-w-full">
        {queueTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setQueueTab(tab.id)}
            className={cn(
              'min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap',
              queueTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#191d26] dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            )}
          >
            <span>{tab.label}</span>
            <span className="font-mono-num text-[11px] text-slate-400">
              {counts[tab.id]}
            </span>
          </button>
        ))}
      </div>

      {/* Filters & Sort */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.tasks.searchPlaceholder}
                aria-label={t.tasks.searchPlaceholder}
                className="pl-9"
              />
            </div>

            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label={t.common.allCategories}
            >
              <option value="all">{t.common.allCategories}</option>
              {taskCategoryOptions.map((catName) => (
                <option key={catName} value={catName}>
                  {cat(catName)}
                </option>
              ))}
            </Select>

            <Select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label={t.tasks.allPriorities}
            >
              <option value="all">{t.tasks.allPriorities}</option>
              <option value="urgent">{t.priorities.urgent}</option>
              <option value="high">{t.priorities.high}</option>
              <option value="medium">{t.priorities.medium}</option>
              <option value="low">{t.priorities.low}</option>
            </Select>

            <Select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label={t.tasks.sortPriority}
            >
              <option value="priority">{t.tasks.sortPriority}</option>
              <option value="dueDate">{t.tasks.sortDueDate}</option>
              <option value="newest">{t.tasks.sortNewest}</option>
            </Select>
          </div>

          {isLoading ? (
            <div className="space-y-2.5 py-2">
              <div className="h-14 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
              <div className="h-14 rounded-xl bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t.tasks.emptyView}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 text-slate-600 dark:text-slate-300"
                onClick={openNewTask}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.tasks.addTask}</span>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
              {filteredTasks.map((task) => {
                const isDone = task.status === 'completed';
                const linkedEv = task.linkedEventId ? eventMap.get(task.linkedEventId) : undefined;
                const totalSubtasks = task.subtasks?.length ?? 0;
                const completedSubtasks =
                  task.subtasks?.filter((st) => st.completed).length ?? 0;
                const isOverdue = !isDone && task.dueDate && task.dueDate < today;

                return (
                  <li
                    key={task.id}
                    className={cn(
                      'py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3',
                      task.pinned &&
                        'border-l-2 border-l-amber-500 bg-amber-500/[0.06] dark:bg-amber-400/[0.07] rounded-xl px-2.5 my-1 first:pt-3 last:pb-3'
                    )}
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => void toggleTaskCompletion(task.id)}
                        aria-label={
                          isDone
                            ? `Mark "${task.title}" incomplete`
                            : `Mark "${task.title}" complete`
                        }
                        className={cn(
                          'mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors',
                          isDone
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 hover:border-blue-500 dark:border-slate-600'
                        )}
                      >
                        {isDone ? <Check className="h-3.5 w-3.5" /> : null}
                      </button>

                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => openEditTask(task)}
                          className="text-left w-full min-w-0 cursor-pointer group"
                        >
                          <p
                            className={cn(
                              'text-sm font-medium break-words [overflow-wrap:anywhere] transition-colors',
                              isDone
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                            )}
                          >
                            {task.pinned ? (
                              <Pin
                                className="inline-block h-3.5 w-3.5 mr-1.5 -mt-0.5 text-amber-500 dark:text-amber-400 fill-current"
                                aria-hidden="true"
                              />
                            ) : null}
                            {task.title}
                          </p>
                          {task.description ? (
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1 break-words [overflow-wrap:anywhere]">
                              {task.description}
                            </p>
                          ) : null}
                        </button>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums flex flex-wrap items-center gap-x-1.5">
                          <span>{cat(task.category)}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={cn(
                              task.priority === 'urgent'
                                ? 'text-red-600 dark:text-red-400 font-medium'
                                : task.priority === 'high'
                                  ? 'text-amber-600 dark:text-amber-400 font-medium'
                                  : ''
                            )}
                          >
                            {t.priorities[task.priority]} {t.tasks.prioritySuffix}
                          </span>
                          {task.dueDate ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className={cn(isOverdue && 'text-red-600 dark:text-red-400')}>
                                {t.tasks.duePrefix}{' '}
                                {formatShortDate(task.dueDate, settings.dateFormat, settings.language)}
                                {task.dueTime ? ` ${task.dueTime}` : ''}
                                {isOverdue ? ` ${t.tasks.overdueTag}` : ''}
                              </span>
                            </>
                          ) : null}
                          {totalSubtasks > 0 ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {completedSubtasks}/{totalSubtasks} {t.tasks.subtasksSuffix}
                              </span>
                            </>
                          ) : null}
                          {linkedEv ? (
                            <>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => setActiveModule('calendar')}
                                className="max-w-[210px] sm:max-w-xs truncate text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                              >
                                {t.tasks.linkedEventPrefix} {linkedEv.title}
                              </button>
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void toggleTaskPin(task.id)}
                        aria-label={`${task.pinned ? t.common.unpin : t.common.pin} ${task.title}`}
                        title={task.pinned ? t.common.unpin : t.common.pin}
                        className={cn(
                          'min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg cursor-pointer transition-colors',
                          task.pinned
                            ? 'bg-amber-500/15 text-amber-600 hover:bg-amber-500/25 dark:text-amber-400'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.06] dark:hover:text-slate-100'
                        )}
                      >
                        <Pin className={cn('h-3.5 w-3.5', task.pinned && 'fill-current')} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditTask(task)}
                        aria-label={`${t.common.edit} ${task.title}`}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingTask(task)}
                        aria-label={`${t.common.delete} ${task.title}`}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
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

      <TaskDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        defaultDate={today}
        events={events}
        editingTask={editingTask}
        defaultStatus={defaultQueueForNew}
        language={settings.language}
      />

      <Dialog
        open={!!deletingTask}
        onClose={() => setDeletingTask(null)}
        title={t.tasks.deleteTitle}
        description={deletingTask ? `${t.tasks.deleteDescPrefix} "${deletingTask.title}"?` : undefined}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setDeletingTask(null)}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" onClick={() => void handleConfirmDelete()}>
            {t.common.delete}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
