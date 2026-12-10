import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Bell,
  BellOff,
  CalendarPlus,
  Check,
  Edit3,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select, Textarea } from '@/src/components/ui/FormControls';
import {
  createReminder,
  db,
  deleteReminder,
  toggleReminderCompleted,
  toggleReminderEnabled,
  updateAppSettings,
  updateReminder,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { dispatchTestReminder } from '@/src/hooks/useLocalReminders';
import { getTranslations } from '@/src/lib/i18n';
import { buildReminderIcs, downloadIcsFile, sanitizeIcsFilename } from '@/src/lib/icsExport';
import { cn, formatShortDate, getTodayDateString } from '@/src/lib/utils';
import { reminderInputSchema, type ReminderInput } from '@/src/lib/validation';
import { useAppStore } from '@/src/stores/useAppStore';
import type { AppSettings, CustomReminder } from '@/src/types/models';

interface RemindersModalProps {
  settings: AppSettings;
}

type ReminderTab = 'active' | 'completed' | 'all';

export function RemindersModal({ settings }: RemindersModalProps) {
  const open = useAppStore((s) => s.remindersModalOpen);
  const closeRemindersModal = useAppStore((s) => s.closeRemindersModal);
  const t = getTranslations(settings.language);
  const today = getTodayDateString(settings.timezone);

  const { data: reminders = [] } = useLiveQuery<CustomReminder[]>(
    () => db.reminders.toArray(),
    []
  );

  const [filterTab, setFilterTab] = React.useState<ReminderTab>('active');
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingReminder, setEditingReminder] = React.useState<CustomReminder | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [notifPermission, setNotifPermission] = React.useState<NotificationPermission | 'unsupported'>(
    () => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission)
  );

  React.useEffect(() => {
    if (!open) return;
    setSubmitError(null);
    if (typeof Notification !== 'undefined') {
      setNotifPermission(Notification.permission);
    }
  }, [open]);

  const form = useForm<ReminderInput>({
    resolver: zodResolver(reminderInputSchema),
    defaultValues: {
      title: '',
      message: '',
      date: today,
      time: '09:00',
      recurrence: 'none',
      soundEnabled: true,
      enabled: true,
    },
  });

  const openCreateForm = () => {
    setEditingReminder(null);
    setSubmitError(null);
    form.reset({
      title: '',
      message: '',
      date: today,
      time: '09:00',
      recurrence: 'none',
      soundEnabled: true,
      enabled: true,
    });
    setFormOpen(true);
  };

  const openEditForm = (reminder: CustomReminder) => {
    setEditingReminder(reminder);
    setSubmitError(null);
    form.reset({
      title: reminder.title,
      message: reminder.message,
      date: reminder.date,
      time: reminder.time,
      recurrence: reminder.recurrence,
      soundEnabled: reminder.soundEnabled,
      enabled: reminder.enabled,
    });
    setFormOpen(true);
  };

  const handleEnableDeviceAlerts = async () => {
    if (typeof Notification === 'undefined') {
      setNotifPermission('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    await updateAppSettings({ notificationsEnabled: perm === 'granted' });
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      setSubmitError(null);
      if (editingReminder) {
        await updateReminder(editingReminder.id, values);
      } else {
        await createReminder(values);
      }
      setFormOpen(false);
      setEditingReminder(null);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save reminder');
    }
  });

  const handleExportIcs = (reminder: CustomReminder) => {
    const ics = buildReminderIcs(reminder);
    downloadIcsFile(sanitizeIcsFilename(reminder.title, 'reminder'), ics);
  };

  const sortedReminders = React.useMemo(() => {
    return [...reminders].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const cmpDate = a.date.localeCompare(b.date);
      if (cmpDate !== 0) return cmpDate;
      return a.time.localeCompare(b.time);
    });
  }, [reminders]);

  const filteredReminders = React.useMemo(() => {
    if (filterTab === 'active') return sortedReminders.filter((r) => !r.completed);
    if (filterTab === 'completed') return sortedReminders.filter((r) => r.completed);
    return sortedReminders;
  }, [sortedReminders, filterTab]);

  const activeCount = reminders.filter((r) => !r.completed && r.enabled).length;
  const completedCount = reminders.filter((r) => r.completed).length;

  const isNotifGranted = settings.notificationsEnabled && notifPermission === 'granted';
  const isNotifDenied = notifPermission === 'denied';

  return (
    <Dialog
      open={open}
      onClose={closeRemindersModal}
      title={t.reminders.managerTitle}
      description={t.reminders.managerDesc}
      maxWidthClassName="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Device Notification Status & Test Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0c0e12] px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Bell className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{t.reminders.deviceNotifTitle}</span>
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {isNotifGranted
                ? t.reminders.deviceNotifGranted
                : isNotifDenied
                  ? t.reminders.deviceNotifBlocked
                  : t.reminders.deviceNotifPrompt}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isNotifGranted && notifPermission !== 'unsupported' ? (
              <Button variant="outline" size="sm" onClick={() => void handleEnableDeviceAlerts()}>
                <Bell className="h-3.5 w-3.5" />
                <span>{t.reminders.enableAlerts}</span>
              </Button>
            ) : null}
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                dispatchTestReminder({
                  title: t.reminders.testTitle,
                  message: t.reminders.testMessage,
                  soundEnabled: true,
                })
              }
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{t.reminders.testAlert}</span>
            </Button>
          </div>
        </div>

        {/* Action Row: Filter Tabs + New Reminder */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-0.5 dark:bg-white/[0.05]">
            {(
              [
                { id: 'active', label: `${t.reminders.tabActive} (${activeCount})` },
                { id: 'completed', label: `${t.reminders.tabCompleted} (${completedCount})` },
                { id: 'all', label: `${t.reminders.tabAll} (${reminders.length})` },
              ] as Array<{ id: ReminderTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={cn(
                  'min-h-[32px] rounded-[10px] px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums',
                  filterTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#191d26] dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {!formOpen ? (
            <Button variant="primary" size="sm" onClick={openCreateForm}>
              <Plus className="h-3.5 w-3.5" />
              <span>{t.reminders.newReminder}</span>
            </Button>
          ) : null}
        </div>

        {/* Create / Edit Form */}
        {formOpen ? (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-blue-500/30 bg-blue-500/[0.03] dark:bg-blue-500/[0.05] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {editingReminder ? t.reminders.editReminder : t.reminders.newReminder}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  setEditingReminder(null);
                }}
                className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>

            {submitError ? (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                {submitError}
              </div>
            ) : null}

            <div>
              <Label htmlFor="rem-title">{t.reminders.reminderTitle}</Label>
              <Input
                id="rem-title"
                placeholder={t.reminders.titlePlaceholder}
                {...form.register('title')}
                autoFocus
              />
              {form.formState.errors.title ? (
                <p className="mt-1 text-xs text-red-500">{form.formState.errors.title.message}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="rem-message">{t.reminders.customMessage}</Label>
              <Textarea
                id="rem-message"
                rows={2}
                placeholder={t.reminders.messagePlaceholder}
                {...form.register('message')}
              />
              {form.formState.errors.message ? (
                <p className="mt-1 text-xs text-red-500">
                  {form.formState.errors.message.message}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label htmlFor="rem-date">{t.reminders.date}</Label>
                <Input id="rem-date" type="date" {...form.register('date')} />
              </div>
              <div>
                <Label htmlFor="rem-time">{t.reminders.time}</Label>
                <Input id="rem-time" type="time" {...form.register('time')} />
              </div>
              <div>
                <Label htmlFor="rem-repeat">{t.reminders.repeat}</Label>
                <Select id="rem-repeat" {...form.register('recurrence')}>
                  <option value="none">{t.recurrence.none}</option>
                  <option value="daily">{t.recurrence.daily}</option>
                  <option value="weekly">{t.recurrence.weekly}</option>
                  <option value="monthly">{t.recurrence.monthly}</option>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  {...form.register('soundEnabled')}
                />
                <span>{t.reminders.soundChime}</span>
              </label>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFormOpen(false);
                    setEditingReminder(null);
                  }}
                >
                  {t.common.cancel}
                </Button>
                <Button type="submit" size="sm" disabled={form.formState.isSubmitting}>
                  {editingReminder ? t.reminders.updateReminder : t.reminders.saveReminder}
                </Button>
              </div>
            </div>
          </form>
        ) : null}

        {/* Reminders List */}
        {filteredReminders.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-white/[0.07]">
            {filterTab === 'completed' ? t.reminders.emptyCompleted : t.reminders.emptyActive}
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.07] border-t border-slate-200/70 dark:border-white/[0.07]">
            {filteredReminders.map((rem) => {
              const isSnoozed =
                typeof rem.snoozedUntilMs === 'number' && rem.snoozedUntilMs > Date.now();
              return (
                <li
                  key={rem.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => void toggleReminderCompleted(rem.id)}
                      aria-label={rem.title}
                      className={cn(
                        'mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer',
                        rem.completed
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-blue-500'
                      )}
                    >
                      {rem.completed ? <Check className="h-3.5 w-3.5" /> : null}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          'text-sm font-semibold text-slate-900 dark:text-slate-100',
                          rem.completed && 'line-through text-slate-400 dark:text-slate-500'
                        )}
                      >
                        {rem.title}
                      </p>
                      <p
                        className={cn(
                          'mt-0.5 text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words',
                          rem.completed && 'text-slate-400 dark:text-slate-500'
                        )}
                      >
                        {rem.message}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        <span className="font-mono-num font-medium">
                          {formatShortDate(rem.date, settings.dateFormat, settings.language)} ·{' '}
                          {rem.time}
                        </span>
                        {rem.recurrence !== 'none' ? ` · ${t.recurrence[rem.recurrence]}` : ''}
                        {' · '}
                        {rem.soundEnabled ? t.reminders.soundOn : t.reminders.soundOff}
                        {!rem.enabled ? ` · ${t.reminders.pausedTag}` : ''}
                        {isSnoozed ? ` · ${t.reminders.snoozedTag}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0 pl-8 sm:pl-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportIcs(rem)}
                      title={t.reminders.addToPhoneCal}
                      className="min-h-[30px] px-2.5 py-1 text-[11px]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      <span>{t.reminders.addToPhoneCal}</span>
                    </Button>

                    <button
                      type="button"
                      onClick={() => void toggleReminderEnabled(rem.id)}
                      aria-label={rem.enabled ? t.reminders.pausedTag : t.reminders.tabActive}
                      title={rem.enabled ? t.reminders.soundOn : t.reminders.pausedTag}
                      className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                    >
                      {rem.enabled ? (
                        rem.soundEnabled ? (
                          <Bell className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5" />
                        )
                      ) : (
                        <BellOff className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(rem)}
                      aria-label={t.common.edit}
                      className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => void deleteReminder(rem.id)}
                      aria-label={t.common.delete}
                      className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Offline Phone Calendar Tip */}
        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-white/[0.07] pt-3">
          {t.reminders.offlineTip}
        </p>
      </div>
    </Dialog>
  );
}
