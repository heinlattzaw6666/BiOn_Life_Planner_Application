import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { createTask, deleteTask, updateTask } from '@/src/db/database';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import { cn, generateId } from '@/src/lib/utils';
import { taskInputSchema, type TaskInput } from '@/src/lib/validation';
import type { AppLanguage, CalendarEvent, Subtask, TaskItem } from '@/src/types/models';

interface TaskDialogProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  events: CalendarEvent[];
  editingTask?: TaskItem | null;
  defaultStatus?: TaskItem['status'];
  language?: AppLanguage;
}

export function TaskDialog({
  open,
  onClose,
  defaultDate,
  events,
  editingTask = null,
  defaultStatus = 'today',
  language = 'en',
}: TaskDialogProps) {
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [subtasks, setSubtasks] = React.useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = React.useState('');
  const t = getTranslations(language);
  const cat = (val: string) => translateCategory(language, val);

  const form = useForm<TaskInput>({
    resolver: zodResolver(taskInputSchema),
    defaultValues: {
      title: '',
      description: '',
      status: defaultStatus,
      priority: 'medium',
      category: 'Personal',
      dueDate: defaultDate,
      dueTime: '',
      linkedEventId: '',
    },
  });

  React.useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    setConfirmDelete(false);
    setNewSubtaskTitle('');

    if (editingTask) {
      form.reset({
        title: editingTask.title,
        description: editingTask.description ?? '',
        status: editingTask.status,
        priority: editingTask.priority,
        category: editingTask.category,
        dueDate: editingTask.dueDate ?? '',
        dueTime: editingTask.dueTime ?? '',
        linkedEventId: editingTask.linkedEventId ?? '',
      });
      setSubtasks(editingTask.subtasks ?? []);
    } else {
      form.reset({
        title: '',
        description: '',
        status: defaultStatus,
        priority: 'medium',
        category: 'Personal',
        dueDate: defaultDate,
        dueTime: '',
        linkedEventId: '',
      });
      setSubtasks([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingTask, defaultDate, defaultStatus]);

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      { id: generateId(), title: trimmed, completed: false },
    ]);
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (id: string) => {
    setSubtasks((prev) =>
      prev.map((st) => (st.id === id ? { ...st, completed: !st.completed } : st))
    );
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((st) => st.id !== id));
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      setSubmitError(null);
      const payload: TaskInput = {
        ...values,
        subtasks,
      };
      if (editingTask) {
        await updateTask(editingTask.id, payload);
      } else {
        await createTask(payload);
      }
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save task');
    }
  });

  const handleDelete = async () => {
    if (!editingTask) return;
    await deleteTask(editingTask.id);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editingTask ? t.taskDialog.editTitle : t.taskDialog.newTitle}
      description={t.taskDialog.description}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {submitError ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
            {submitError}
          </div>
        ) : null}

        <div>
          <Label htmlFor="task-title">{t.taskDialog.taskTitle}</Label>
          <Input
            id="task-title"
            placeholder={t.taskDialog.titlePlaceholder}
            {...form.register('title')}
            autoFocus
          />
          {form.formState.errors.title ? (
            <p className="mt-1 text-xs text-red-500">{form.formState.errors.title.message}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="task-status">{t.taskDialog.queue}</Label>
            <Select id="task-status" {...form.register('status')}>
              <option value="today">{t.taskStatuses.today}</option>
              <option value="inbox">{t.taskStatuses.inbox}</option>
              <option value="upcoming">{t.taskStatuses.upcoming}</option>
              <option value="completed">{t.taskStatuses.completed}</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="task-priority">{t.taskDialog.priority}</Label>
            <Select id="task-priority" {...form.register('priority')}>
              <option value="low">{t.priorities.low}</option>
              <option value="medium">{t.priorities.medium}</option>
              <option value="high">{t.priorities.high}</option>
              <option value="urgent">{t.priorities.urgent}</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="task-category">{t.taskDialog.category}</Label>
            <Select id="task-category" {...form.register('category')}>
              <option value="Personal">{cat('Personal')}</option>
              <option value="School">{cat('School')}</option>
              <option value="Study">{cat('Study')}</option>
              <option value="Part-time Work">{cat('Part-time Work')}</option>
              <option value="Errands">{cat('Errands')}</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="task-linked-event">{t.taskDialog.linkedEvent}</Label>
            <Select id="task-linked-event" {...form.register('linkedEventId')}>
              <option value="">{t.taskDialog.noLinkedEvent}</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.startDate})
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="task-due-date">{t.taskDialog.dueDateLabel}</Label>
            <Input id="task-due-date" type="date" {...form.register('dueDate')} />
          </div>
          <div>
            <Label htmlFor="task-due-time">{t.taskDialog.dueTimeOptional}</Label>
            <Input id="task-due-time" type="time" {...form.register('dueTime')} />
          </div>
        </div>

        <div>
          <Label htmlFor="task-desc">{t.taskDialog.descOptional}</Label>
          <Textarea
            id="task-desc"
            placeholder={t.taskDialog.descPlaceholder}
            rows={2}
            {...form.register('description')}
          />
        </div>

        {/* Subtasks */}
        <div className="pt-1">
          <Label>
            {t.taskDialog.subtasks} ({subtasks.length})
          </Label>
          <div className="flex items-center gap-2">
            <Input
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSubtask();
                }
              }}
              placeholder={t.taskDialog.addSubtaskPlaceholder}
              aria-label={t.taskDialog.addSubtaskPlaceholder}
            />
            <Button variant="secondary" size="sm" onClick={handleAddSubtask}>
              <Plus className="h-3.5 w-3.5" />
              <span>{t.common.add}</span>
            </Button>
          </div>

          {subtasks.length > 0 ? (
            <ul className="mt-2.5 divide-y divide-slate-200/70 dark:divide-white/[0.07] rounded-xl border border-slate-200/80 dark:border-white/[0.08] px-3">
              {subtasks.map((st) => (
                <li key={st.id} className="py-2 flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={st.completed}
                      onChange={() => handleToggleSubtask(st.id)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span
                      className={cn(
                        'text-xs truncate',
                        st.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-800 dark:text-slate-200'
                      )}
                    >
                      {st.title}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(st.id)}
                    aria-label={t.common.delete}
                    className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
          <div>
            {editingTask ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <Button variant="danger" size="sm" onClick={() => void handleDelete()}>
                    {t.common.confirmDelete}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                    {t.common.keep}
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                  className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.common.delete}</span>
                </Button>
              )
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {editingTask ? t.common.saveChanges : t.taskDialog.createTask}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
