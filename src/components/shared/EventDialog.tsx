import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarPlus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import { createEvent, deleteEvent, updateEvent } from '@/src/db/database';
import { getTranslations, translateCategory } from '@/src/lib/i18n';
import { buildEventIcs, downloadIcsFile, sanitizeIcsFilename } from '@/src/lib/icsExport';
import { EVENT_CATEGORY_COLORS } from '@/src/lib/utils';
import { eventInputSchema, type EventInput } from '@/src/lib/validation';
import type { AppLanguage, CalendarEvent, EventCategory } from '@/src/types/models';

interface EventDialogProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  editingEvent?: CalendarEvent | null;
  language?: AppLanguage;
}

export function EventDialog({
  open,
  onClose,
  defaultDate,
  editingEvent = null,
  language = 'en',
}: EventDialogProps) {
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const t = getTranslations(language);
  const cat = (val: string) => translateCategory(language, val);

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
      reminderMessage: '',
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
        reminderMessage: editingEvent.reminderMessage ?? '',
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
        reminderMessage: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingEvent, defaultDate]);

  const isAllDay = form.watch('isAllDay');
  const reminderMinutes = form.watch('reminderMinutes');

  const handleExportEventIcs = () => {
    const vals = form.getValues();
    const previewEvent: CalendarEvent = {
      id: editingEvent?.id ?? `draft-${Date.now()}`,
      title: vals.title.trim() || 'BiOn Event',
      category: vals.category,
      startDate: vals.startDate,
      endDate: vals.endDate,
      startTime: vals.isAllDay ? undefined : vals.startTime,
      endTime: vals.isAllDay ? undefined : vals.endTime,
      isAllDay: vals.isAllDay,
      recurrence: vals.recurrence,
      reminderMinutes: vals.reminderMinutes,
      color: EVENT_CATEGORY_COLORS[vals.category],
      notes: vals.notes,
      reminderMessage: vals.reminderMessage,
      createdAt: editingEvent?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    downloadIcsFile(
      sanitizeIcsFilename(previewEvent.title, 'event'),
      buildEventIcs(previewEvent)
    );
  };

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
      title={editingEvent ? t.eventDialog.editTitle : t.eventDialog.newTitle}
      description={t.eventDialog.description}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {submitError ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
            {submitError}
          </div>
        ) : null}

        <div>
          <Label htmlFor="ev-title">{t.eventDialog.eventTitle}</Label>
          <Input
            id="ev-title"
            placeholder={t.eventDialog.titlePlaceholder}
            {...form.register('title')}
            autoFocus
          />
          {form.formState.errors.title ? (
            <p className="mt-1 text-xs text-red-500">{form.formState.errors.title.message}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="ev-category">{t.eventDialog.category}</Label>
            <Select
              id="ev-category"
              {...form.register('category', {
                onChange: (e) => {
                  const selected = e.target.value as EventCategory;
                  form.setValue('color', EVENT_CATEGORY_COLORS[selected]);
                },
              })}
            >
              <option value="School">{cat('School')}</option>
              <option value="Part-time Work">{cat('Part-time Work')}</option>
              <option value="Study">{cat('Study')}</option>
              <option value="Personal">{cat('Personal')}</option>
              <option value="Important Deadline">{cat('Important Deadline')}</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="ev-recurrence">{t.eventDialog.recurrence}</Label>
            <Select id="ev-recurrence" {...form.register('recurrence')}>
              <option value="none">{t.recurrence.none}</option>
              <option value="daily">{t.recurrence.daily}</option>
              <option value="weekly">{t.recurrence.weekly}</option>
              <option value="monthly">{t.recurrence.monthly}</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="ev-start-date">{t.eventDialog.startDate}</Label>
            <Input id="ev-start-date" type="date" {...form.register('startDate')} />
          </div>
          <div>
            <Label htmlFor="ev-end-date">{t.eventDialog.endDate}</Label>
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
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              {...form.register('isAllDay')}
            />
            <span>{t.eventDialog.allDayEvent}</span>
          </label>

          <div className="w-44">
            <Select
              aria-label={t.calendar.reminders}
              value={form.watch('reminderMinutes') === null ? 'none' : String(form.watch('reminderMinutes'))}
              onChange={(e) => {
                const val = e.target.value;
                form.setValue('reminderMinutes', val === 'none' ? null : Number(val));
              }}
              className="min-h-[44px] sm:min-h-[36px] text-base sm:text-xs"
            >
              <option value="none">{t.eventDialog.noReminder}</option>
              <option value="5">{t.eventDialog.min5}</option>
              <option value="15">{t.eventDialog.min15}</option>
              <option value="30">{t.eventDialog.min30}</option>
              <option value="60">{t.eventDialog.hour1}</option>
              <option value="1440">{t.eventDialog.day1}</option>
            </Select>
          </div>
        </div>

        {!isAllDay ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="ev-start-time">{t.eventDialog.startTime}</Label>
              <Input id="ev-start-time" type="time" {...form.register('startTime')} />
            </div>
            <div>
              <Label htmlFor="ev-end-time">{t.eventDialog.endTime}</Label>
              <Input id="ev-end-time" type="time" {...form.register('endTime')} />
            </div>
          </div>
        ) : null}

        {reminderMinutes !== null ? (
          <div>
            <Label htmlFor="ev-reminder-msg">{t.eventDialog.reminderMessageLabel}</Label>
            <Input
              id="ev-reminder-msg"
              placeholder={t.eventDialog.reminderMessagePlaceholder}
              {...form.register('reminderMessage')}
            />
          </div>
        ) : null}

        <div>
          <Label htmlFor="ev-notes">{t.eventDialog.notesOptional}</Label>
          <Textarea
            id="ev-notes"
            placeholder={t.eventDialog.notesPlaceholder}
            rows={3}
            {...form.register('notes')}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            {editingEvent ? (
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
            <Button variant="outline" size="sm" onClick={handleExportEventIcs}>
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>{t.eventDialog.addToPhoneCalendar}</span>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {editingEvent ? t.common.saveChanges : t.eventDialog.createEvent}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
