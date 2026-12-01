import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { createEvent, deleteEvent, updateEvent } from '@/src/db/database';
import { EVENT_CATEGORY_COLORS } from '@/src/lib/utils';
import { eventInputSchema, type EventInput } from '@/src/lib/validation';
import type { CalendarEvent, EventCategory } from '@/src/types/models';

interface EventDialogProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  editingEvent?: CalendarEvent | null;
}

export function EventDialog({
  open,
  onClose,
  defaultDate,
  editingEvent = null,
}: EventDialogProps) {
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const form = useForm<EventInput>({
    resolver: zodResolver(eventInputSchema),
    defaultValues: {
      title: '',
      category: 'School',
      startDate: defaultDate,
      endDate: defaultDate,
      startTime: '09:00',
      endTime: '10:00',
      isAllDay: false,
      recurrence: 'none',
      reminderMinutes: 15,
      color: EVENT_CATEGORY_COLORS.School,
      notes: '',
    },
  });

  React.useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    setConfirmDelete(false);
    if (editingEvent) {
      form.reset({
        title: editingEvent.title,
        category: editingEvent.category,
        startDate: editingEvent.startDate,
        endDate: editingEvent.endDate,
        startTime: editingEvent.startTime ?? '09:00',
        endTime: editingEvent.endTime ?? '10:00',
        isAllDay: editingEvent.isAllDay,
        recurrence: editingEvent.recurrence,
        reminderMinutes: editingEvent.reminderMinutes,
        color: editingEvent.color,
        notes: editingEvent.notes ?? '',
      });
    } else {
      form.reset({
        title: '',
        category: 'School',
        startDate: defaultDate,
        endDate: defaultDate,
        startTime: '09:00',
        endTime: '10:00',
        isAllDay: false,
        recurrence: 'none',
        reminderMinutes: 15,
        color: EVENT_CATEGORY_COLORS.School,
        notes: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingEvent, defaultDate]);

  const isAllDay = form.watch('isAllDay');

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      setSubmitError(null);
      const payload: EventInput = {
        ...values,
        color: EVENT_CATEGORY_COLORS[values.category],
      };
      if (editingEvent) {
        await updateEvent(editingEvent.id, payload);
      } else {
        await createEvent(payload);
      }
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save event');
    }
  });

  const handleDelete = async () => {
    if (!editingEvent) return;
    await deleteEvent(editingEvent.id);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={editingEvent ? 'Edit Event' : 'New Calendar Event'}
      description="Stored locally in IndexedDB"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {submitError ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
            {submitError}
          </div>
        ) : null}

        <div>
          <Label htmlFor="ev-title">Event Title</Label>
          <Input
            id="ev-title"
            placeholder="e.g., Database Systems Lecture / Part-time Shift"
            {...form.register('title')}
            autoFocus
          />
          {form.formState.errors.title ? (
            <p className="mt-1 text-xs text-red-500">{form.formState.errors.title.message}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="ev-category">Category</Label>
            <Select
              id="ev-category"
              {...form.register('category', {
                onChange: (e) => {
                  const cat = e.target.value as EventCategory;
                  form.setValue('color', EVENT_CATEGORY_COLORS[cat]);
                },
              })}
            >
              <option value="School">School</option>
              <option value="Part-time Work">Part-time Work</option>
              <option value="Study">Study</option>
              <option value="Personal">Personal</option>
              <option value="Important Deadline">Important Deadline</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="ev-recurrence">Recurrence</Label>
            <Select id="ev-recurrence" {...form.register('recurrence')}>
              <option value="none">Does not repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="ev-start-date">Start Date</Label>
            <Input id="ev-start-date" type="date" {...form.register('startDate')} />
          </div>
          <div>
            <Label htmlFor="ev-end-date">End Date</Label>
            <Input id="ev-end-date" type="date" {...form.register('endDate')} />
            {form.formState.errors.endDate ? (
              <p className="mt-1 text-xs text-red-500">{form.formState.errors.endDate.message}</p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 min-h-[36px] cursor-pointer">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              {...form.register('isAllDay')}
            />
            <span>All-day event</span>
          </label>

          <div className="w-44">
            <Select
              aria-label="Reminder"
              value={form.watch('reminderMinutes') === null ? 'none' : String(form.watch('reminderMinutes'))}
              onChange={(e) => {
                const val = e.target.value;
                form.setValue('reminderMinutes', val === 'none' ? null : Number(val));
              }}
              className="min-h-[36px] text-xs"
            >
              <option value="none">No reminder</option>
              <option value="5">5 min before</option>
              <option value="15">15 min before</option>
              <option value="30">30 min before</option>
              <option value="60">1 hour before</option>
              <option value="1440">1 day before</option>
            </Select>
          </div>
        </div>

        {!isAllDay ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="ev-start-time">Start Time</Label>
              <Input id="ev-start-time" type="time" {...form.register('startTime')} />
            </div>
            <div>
              <Label htmlFor="ev-end-time">End Time</Label>
              <Input id="ev-end-time" type="time" {...form.register('endTime')} />
            </div>
          </div>
        ) : null}

        <div>
          <Label htmlFor="ev-notes">Notes (optional)</Label>
          <Textarea
            id="ev-notes"
            placeholder="Room number, shift notes, exam topics..."
            rows={3}
            {...form.register('notes')}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-[#232836]">
          <div>
            {editingEvent ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <Button variant="danger" size="sm" onClick={() => void handleDelete()}>
                    Confirm Delete
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                    Keep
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
                  <span>Delete</span>
                </Button>
              )
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {editingEvent ? 'Save Changes' : 'Create Event'}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
