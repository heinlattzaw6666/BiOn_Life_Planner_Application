import * as React from 'react';
import {
  Download,
  Eye,
  EyeOff,
  Lock,
  Monitor,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { PWAInstallButton } from '@/src/components/pwa/PWAInstallButton';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select } from '@/src/components/ui/FormControls';
import {
  clearAllUserData,
  db,
  exportAllData,
  restoreBackupData,
  updateAppSettings,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import {
  decryptBackupEnvelope,
  encryptBackupPayload,
  inspectBackupFileText,
} from '@/src/lib/backupCrypto';
import {
  cn,
  formatCurrency,
  formatDisplayDate,
  getTodayDateString,
} from '@/src/lib/utils';
import type { BackupPayload, EncryptedBackupEnvelope } from '@/src/lib/validation';
import type {
  AppSettings,
  CurrencyCode,
  DateFormatMode,
  FirstDayOfWeek,
  ThemeMode,
} from '@/src/types/models';

const REGION_PRESETS: Array<{
  id: string;
  label: string;
  sublabel: string;
  timezone: string;
  currency: CurrencyCode;
  dateFormat: DateFormatMode;
}> = [
  {
    id: 'jp',
    label: 'Japan',
    sublabel: 'Tokyo · ¥ JPY',
    timezone: 'Asia/Tokyo',
    currency: 'JPY',
    dateFormat: 'ja-JP',
  },
  {
    id: 'mm',
    label: 'Myanmar',
    sublabel: 'Yangon · MMK',
    timezone: 'Asia/Yangon',
    currency: 'MMK',
    dateFormat: 'dd/MM/yyyy',
  },
  {
    id: 'kr',
    label: 'Korea',
    sublabel: 'Seoul · ₩ KRW',
    timezone: 'Asia/Seoul',
    currency: 'KRW',
    dateFormat: 'ko-KR',
  },
  {
    id: 'th',
    label: 'Thailand',
    sublabel: 'Bangkok · ฿ THB',
    timezone: 'Asia/Bangkok',
    currency: 'THB',
    dateFormat: 'dd/MM/yyyy',
  },
  {
    id: 'us',
    label: 'United States',
    sublabel: 'New York · $ USD',
    timezone: 'America/New_York',
    currency: 'USD',
    dateFormat: 'en-US',
  },
  {
    id: 'eu',
    label: 'Europe',
    sublabel: 'London · € EUR',
    timezone: 'Europe/London',
    currency: 'EUR',
    dateFormat: 'en-GB',
  },
];

interface SettingsViewProps {
  settings: AppSettings;
}

function triggerJsonDownload(filename: string, data: unknown) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function SettingsView({ settings }: SettingsViewProps) {
  const today = getTodayDateString(settings.timezone);
  const [confirmClearOpen, setConfirmClearOpen] = React.useState(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
  const [errorBanner, setErrorBanner] = React.useState<string | null>(null);

  // Export Backup Dialog state
  const [exportDialogOpen, setExportDialogOpen] = React.useState(false);
  const [exportPassword, setExportPassword] = React.useState('');
  const [exportConfirmPassword, setExportConfirmPassword] = React.useState('');
  const [showExportPassword, setShowExportPassword] = React.useState(false);
  const [exportError, setExportError] = React.useState<string | null>(null);
  const [isExporting, setIsExporting] = React.useState(false);

  // Import / Restore Dialog state
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [importDialogOpen, setImportDialogOpen] = React.useState(false);
  const [importFileName, setImportFileName] = React.useState('');
  const [pendingEnvelope, setPendingEnvelope] = React.useState<EncryptedBackupEnvelope | null>(null);
  const [decryptPassword, setDecryptPassword] = React.useState('');
  const [showDecryptPassword, setShowDecryptPassword] = React.useState(false);
  const [readyPayload, setReadyPayload] = React.useState<BackupPayload | null>(null);
  const [restoreMode, setRestoreMode] = React.useState<'replace' | 'merge'>('replace');
  const [importError, setImportError] = React.useState<string | null>(null);
  const [isImporting, setIsImporting] = React.useState(false);

  const { data: counts } = useLiveQuery(async () => {
    const [events, tasks, studySessions, habits, transactions, journalEntries, goals, projects] =
      await Promise.all([
        db.events.count(),
        db.tasks.count(),
        db.studySessions.count(),
        db.habits.count(),
        db.transactions.count(),
        db.journalEntries.count(),
        db.goals.count(),
        db.projects.count(),
      ]);
    return {
      events,
      tasks,
      studySessions,
      habits,
      transactions,
      journalEntries,
      goals,
      projects,
    };
  }, []);

  const statusTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const showTempStatus = (msg: string, duration = 3000) => {
    setErrorBanner(null);
    setStatusMessage(msg);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
      statusTimerRef.current = null;
    }, duration);
  };

  const handleUpdate = async (patch: Parameters<typeof updateAppSettings>[0]) => {
    try {
      await updateAppSettings(patch);
      showTempStatus('Preferences saved locally to IndexedDB.', 2500);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save preferences.');
    }
  };

  const handleConfirmClear = async () => {
    try {
      await clearAllUserData();
      setConfirmClearOpen(false);
      showTempStatus('All local records cleared.', 3000);
    } catch (err) {
      setConfirmClearOpen(false);
      setErrorBanner(err instanceof Error ? err.message : 'Failed to clear local records.');
    }
  };

  const openExportDialog = () => {
    setExportPassword('');
    setExportConfirmPassword('');
    setShowExportPassword(false);
    setExportError(null);
    setExportDialogOpen(true);
  };

  const handleExportBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    setExportError(null);

    const trimmedPass = exportPassword;
    if (trimmedPass.length > 0) {
      if (trimmedPass.length < 4) {
        setExportError('Password must be at least 4 characters (or leave blank for plain JSON).');
        return;
      }
      if (trimmedPass !== exportConfirmPassword) {
        setExportError('Passwords do not match.');
        return;
      }
    }

    setIsExporting(true);
    try {
      const payload = await exportAllData();
      if (trimmedPass.length > 0) {
        const envelope = await encryptBackupPayload(payload, trimmedPass);
        triggerJsonDownload(`bion-backup-${today}.encrypted.json`, envelope);
        setExportDialogOpen(false);
        showTempStatus('Encrypted backup exported. Save it safely in your device folder.', 4000);
      } else {
        triggerJsonDownload(`bion-backup-${today}.json`, payload);
        setExportDialogOpen(false);
        showTempStatus('JSON backup exported. Save it to your Files / Downloads folder.', 4000);
      }
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Failed to export backup');
    } finally {
      setIsExporting(false);
    }
  };

  const handleBackupFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorBanner(null);
    setImportError(null);
    setDecryptPassword('');
    setShowDecryptPassword(false);
    setPendingEnvelope(null);
    setReadyPayload(null);
    setRestoreMode('replace');
    setImportFileName(file.name);

    try {
      if (file.size > 25 * 1024 * 1024) {
        throw new Error('Backup file is too large (maximum 25 MB).');
      }
      const text = await file.text();
      const parsed = inspectBackupFileText(text);
      if (parsed.kind === 'encrypted') {
        setPendingEnvelope(parsed.envelope);
      } else {
        setReadyPayload(parsed.payload);
      }
      setImportDialogOpen(true);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to read selected backup file.');
    }
  };

  const handleUnlockEncryptedBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingEnvelope) return;
    setImportError(null);
    setIsImporting(true);
    try {
      const decrypted = await decryptBackupEnvelope(pendingEnvelope, decryptPassword);
      setReadyPayload(decrypted);
      setPendingEnvelope(null);
      setDecryptPassword('');
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Incorrect password or invalid encrypted backup.'
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!readyPayload) return;
    setImportError(null);
    setIsImporting(true);
    try {
      await restoreBackupData(readyPayload, restoreMode);
      setImportDialogOpen(false);
      setReadyPayload(null);
      showTempStatus(
        restoreMode === 'replace'
          ? 'Backup restored successfully (all records replaced).'
          : 'Backup merged into your local workspace.',
        4000
      );
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to restore backup data.');
    } finally {
      setIsImporting(false);
    }
  };

  const themeOptions: Array<{ value: ThemeMode; label: string; icon: typeof Moon }> = [
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="max-w-3xl space-y-5">
      {statusMessage ? (
        <div
          role="status"
          className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs font-medium text-indigo-700 dark:text-indigo-300"
        >
          {statusMessage}
        </div>
      ) : null}

      {errorBanner ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-600 dark:text-red-400"
        >
          {errorBanner}
        </div>
      ) : null}

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Theme Mode</Label>
            <div className="grid grid-cols-3 gap-2.5">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = settings.theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleUpdate({ theme: opt.value })}
                    className={cn(
                      'min-h-[44px] flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-[#232836] dark:text-slate-300 dark:hover:bg-[#181c26]'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Regional & Calendar Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Regional &amp; Format Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label>Quick Region Presets (Timezone · Calendar · Finance)</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {REGION_PRESETS.map((preset) => {
                const isActive =
                  settings.timezone === preset.timezone &&
                  settings.currency === preset.currency &&
                  settings.dateFormat === preset.dateFormat;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      handleUpdate({
                        timezone: preset.timezone,
                        currency: preset.currency,
                        dateFormat: preset.dateFormat,
                      })
                    }
                    className={cn(
                      'rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer',
                      isActive
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-[#232836] dark:text-slate-300 dark:hover:bg-[#181c26]'
                    )}
                  >
                    <p className="text-xs font-semibold">{preset.label}</p>
                    <p className="mt-0.5 text-[11px] opacity-80">{preset.sublabel}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="pref-language">Greeting Language</Label>
              <Select
                id="pref-language"
                value={settings.language}
                onChange={(e) => handleUpdate({ language: e.target.value as 'en' | 'ja' })}
              >
                <option value="en">English</option>
                <option value="ja">日本語 (Japanese)</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="pref-date-format">Date Format (Calendar &amp; Logs)</Label>
              <Select
                id="pref-date-format"
                value={settings.dateFormat}
                onChange={(e) => handleUpdate({ dateFormat: e.target.value as DateFormatMode })}
              >
                <option value="ja-JP">Japanese (2026年11月29日)</option>
                <option value="dd/MM/yyyy">Myanmar / Thailand / Intl (29/11/2026)</option>
                <option value="en-GB">Day Month Year (29 Nov 2026)</option>
                <option value="ko-KR">Korean (2026년 11월 29일)</option>
                <option value="th-TH">Thai Buddhist Era (29 พ.ย. 2569)</option>
                <option value="iso">ISO (2026-11-29)</option>
                <option value="en-US">US (Nov 29, 2026)</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="pref-first-day">First Day of Week</Label>
              <Select
                id="pref-first-day"
                value={settings.firstDayOfWeek}
                onChange={(e) =>
                  handleUpdate({ firstDayOfWeek: e.target.value as FirstDayOfWeek })
                }
              >
                <option value="monday">Monday</option>
                <option value="sunday">Sunday</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="pref-currency">Finance Currency</Label>
              <Select
                id="pref-currency"
                value={settings.currency}
                onChange={(e) =>
                  handleUpdate({ currency: e.target.value as CurrencyCode })
                }
              >
                <option value="JPY">JPY (¥) — Japan</option>
                <option value="MMK">MMK (Kyat) — Myanmar</option>
                <option value="KRW">KRW (₩) — Korea (Won)</option>
                <option value="THB">THB (฿) — Thailand (Baht)</option>
                <option value="USD">USD ($) — United States</option>
                <option value="EUR">EUR (€) — Eurozone</option>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="pref-timezone">Timezone</Label>
              <Select
                id="pref-timezone"
                value={settings.timezone}
                onChange={(e) => handleUpdate({ timezone: e.target.value })}
              >
                <option value="Asia/Tokyo">Asia/Tokyo — Japan (JST, UTC+9)</option>
                <option value="Asia/Yangon">Asia/Yangon — Myanmar (MMT, UTC+6:30)</option>
                <option value="Asia/Seoul">Asia/Seoul — Korea (KST, UTC+9)</option>
                <option value="Asia/Bangkok">Asia/Bangkok — Thailand (ICT, UTC+7)</option>
                <option value="UTC">UTC</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST/PDT)</option>
                <option value="America/New_York">America/New_York (EST/EDT)</option>
                <option value="Europe/London">Europe/London (GMT/BST)</option>
              </Select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#232836] dark:bg-[#0e1117] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <span className="text-slate-500 dark:text-slate-400">Calendar Date: </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {formatDisplayDate(today, settings.dateFormat, settings.timezone)}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-500 dark:text-slate-400">Finance Format: </span>
              <span className="font-mono-num font-semibold text-indigo-600 dark:text-indigo-400">
                {formatCurrency(12500, settings.currency)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Offline App & Home Screen Install */}
      <Card>
        <CardHeader>
          <CardTitle>Offline App &amp; Home Screen Install</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Install BiOn as a Standalone Offline App
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              On iPhone Safari tap <strong>Share → Add to Home Screen</strong>. On PC Chrome or Edge,
              use the Install button to run offline from your desktop.
            </p>
          </div>
          <div className="shrink-0">
            <PWAInstallButton variant="settings" />
          </div>
        </CardContent>
      </Card>

      {/* Local IndexedDB Storage & Backup */}
      <Card>
        <CardHeader>
          <CardTitle>Local Storage &amp; JSON Backup</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All personal records stay exclusively in your browser&apos;s local IndexedDB database
            with zero cloud sync. Export a backup to your device folder (On My iPhone / Downloads)
            anytime, optionally locked with a password.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            {[
              { label: 'Events', value: counts?.events ?? 0 },
              { label: 'Tasks', value: counts?.tasks ?? 0 },
              { label: 'Study Logs', value: counts?.studySessions ?? 0 },
              { label: 'Habits', value: counts?.habits ?? 0 },
              { label: 'Transactions', value: counts?.transactions ?? 0 },
              { label: 'Journal', value: counts?.journalEntries ?? 0 },
              { label: 'Goals', value: counts?.goals ?? 0 },
              { label: 'Projects', value: counts?.projects ?? 0 },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200/80 dark:border-[#232836] px-3.5 py-2.5"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="mt-1 font-mono-num text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-[#232836] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Backup &amp; Restore (.json)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Save to iPhone Files / local folder, or restore from a previous backup.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleBackupFileSelected}
                className="hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import / Restore</span>
              </Button>
              <Button variant="primary" size="sm" onClick={openExportDialog}>
                <Download className="h-3.5 w-3.5" />
                <span>Export Backup</span>
              </Button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-[#232836] flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Clear All Local Data
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Permanently remove events, tasks, transactions, and logs from this device.
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setConfirmClearOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Data</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Export Backup Dialog */}
      <Dialog
        open={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        title="Export Local Backup"
        description="Save all events, tasks, study logs, habits, finance, journal, and goals as a JSON file."
      >
        <form onSubmit={handleExportBackup} className="space-y-4">
          {exportError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {exportError}
            </div>
          ) : null}

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-[#232836] dark:bg-[#0e1117] p-3 text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <p className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-indigo-500" />
              <span>Optional Password Encryption (AES-256)</span>
            </p>
            <p>
              Leave blank to save a standard readable JSON file, or enter a password to lock the
              file so nobody can read your journal or finances without it.
            </p>
          </div>

          <div>
            <Label htmlFor="export-backup-pass">Encryption Password (Optional)</Label>
            <div className="relative">
              <Input
                id="export-backup-pass"
                type={showExportPassword ? 'text' : 'password'}
                value={exportPassword}
                onChange={(e) => setExportPassword(e.target.value)}
                placeholder="Leave blank for plain JSON..."
                autoComplete="new-password"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowExportPassword((v) => !v)}
                aria-label={showExportPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                {showExportPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {exportPassword.length > 0 ? (
            <div>
              <Label htmlFor="export-backup-pass-confirm">Confirm Encryption Password</Label>
              <Input
                id="export-backup-pass-confirm"
                type={showExportPassword ? 'text' : 'password'}
                value={exportConfirmPassword}
                onChange={(e) => setExportConfirmPassword(e.target.value)}
                placeholder="Re-enter password..."
                autoComplete="new-password"
              />
              <p className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">
                Keep this password safe — BiOn never stores it and cannot recover forgotten passwords.
              </p>
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setExportDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isExporting}>
              <Download className="h-3.5 w-3.5" />
              <span>
                {isExporting
                  ? 'Preparing...'
                  : exportPassword.length > 0
                    ? 'Export Encrypted Backup'
                    : 'Export Plain JSON'}
              </span>
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Import / Restore Backup Dialog */}
      <Dialog
        open={importDialogOpen}
        onClose={() => {
          setImportDialogOpen(false);
          setPendingEnvelope(null);
          setReadyPayload(null);
        }}
        title={pendingEnvelope ? 'Unlock Encrypted Backup' : 'Restore Backup'}
        description={importFileName ? `Selected file: ${importFileName}` : undefined}
      >
        {pendingEnvelope ? (
          <form onSubmit={handleUnlockEncryptedBackup} className="space-y-4">
            {importError ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                {importError}
              </div>
            ) : null}

            <p className="text-xs text-slate-600 dark:text-slate-400">
              This backup is encrypted. Enter the password used when exporting to preview and
              restore its data.
            </p>

            <div>
              <Label htmlFor="import-decrypt-pass">Backup Password</Label>
              <div className="relative">
                <Input
                  id="import-decrypt-pass"
                  type={showDecryptPassword ? 'text' : 'password'}
                  value={decryptPassword}
                  onChange={(e) => setDecryptPassword(e.target.value)}
                  placeholder="Enter password..."
                  autoComplete="current-password"
                  autoFocus
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowDecryptPassword((v) => !v)}
                  aria-label={showDecryptPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showDecryptPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setImportDialogOpen(false);
                  setPendingEnvelope(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isImporting}>
                <Lock className="h-3.5 w-3.5" />
                <span>{isImporting ? 'Decrypting...' : 'Unlock & Preview'}</span>
              </Button>
            </div>
          </form>
        ) : readyPayload ? (
          <div className="space-y-4">
            {importError ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                {importError}
              </div>
            ) : null}

            <div className="rounded-xl border border-slate-200/80 dark:border-[#232836] p-3.5 space-y-2.5">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Backup Contents (exported {readyPayload.exportedAt.slice(0, 10)})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
                <div>
                  <span className="text-slate-500">Events:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.events.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">Tasks:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.tasks.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">Study:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.studySessions.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">Habits:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.habits.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">Finance:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.transactions.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">Journal:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.journalEntries.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">Goals:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.goals.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">Projects:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.projects.length}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Restore Mode</Label>
              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-[#232836] p-3 cursor-pointer">
                <input
                  type="radio"
                  name="restore-mode"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                  className="mt-0.5 text-indigo-600 focus:ring-indigo-500"
                />
                <div className="text-xs">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    Replace all current data (Recommended)
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Clears current device records and restores cleanly from this backup.
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-[#232836] p-3 cursor-pointer">
                <input
                  type="radio"
                  name="restore-mode"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                  className="mt-0.5 text-indigo-600 focus:ring-indigo-500"
                />
                <div className="text-xs">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    Merge with existing data
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    Keeps existing items and adds or updates matching IDs from the backup.
                  </p>
                </div>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setImportDialogOpen(false);
                  setReadyPayload(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={isImporting}
                onClick={() => void handleConfirmRestore()}
              >
                {isImporting ? 'Restoring...' : 'Restore Backup'}
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title="Clear all local data?"
        description="This permanently deletes all events, tasks, transactions, study logs, habits, journal entries, goals, and projects on this device. Settings are preserved."
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setConfirmClearOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirmClear}>
            Delete Everything
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
