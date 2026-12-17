import * as React from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Globe,
  Languages,
  Lock,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/Card';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input, Label, Select } from '@/src/components/ui/FormControls';
import {
  addCustomCategory,
  clearAllUserData,
  exportAllData,
  removeCustomCategory,
  restoreBackupData,
  updateAppSettings,
} from '@/src/db/database';
import {
  decryptBackupEnvelope,
  encryptBackupPayload,
  inspectBackupFileText,
} from '@/src/lib/backupCrypto';
import { ALL_HOLIDAY_COUNTRIES, resolveHolidayCalendars } from '@/src/lib/holidays';
import { getTranslations } from '@/src/lib/i18n';
import {
  DEFAULT_MOBILE_NAV_TABS,
  NAV_ITEMS,
  resolveMobileNavTabs,
} from '@/src/lib/navigation';
import {
  cn,
  formatCurrency,
  formatDisplayDate,
  getTodayDateString,
} from '@/src/lib/utils';
import type { BackupPayload, EncryptedBackupEnvelope } from '@/src/lib/validation';
import type {
  AppLanguage,
  AppSettings,
  CurrencyCode,
  CustomCategoryScope,
  DateFormatMode,
  FirstDayOfWeek,
  HolidayCountry,
  ModuleId,
  ThemeMode,
} from '@/src/types/models';

const LANGUAGE_OPTIONS: Array<{ value: AppLanguage; label: string; nativeHint: string }> = [
  { value: 'en', label: 'English', nativeHint: 'EN' },
  { value: 'my', label: 'မြန်မာ (Burmese)', nativeHint: 'MY' },
  { value: 'ja', label: '日本語 (Japanese)', nativeHint: 'JA' },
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
  const t = getTranslations(settings.language);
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

  // Custom Categories Manager state
  const [catScope, setCatScope] = React.useState<CustomCategoryScope>('expense');
  const [newCategoryName, setNewCategoryName] = React.useState('');
  const [categoryError, setCategoryError] = React.useState<string | null>(null);

  // Mobile Bottom Bar Tabs customization state
  const resolvedMobileTabs = React.useMemo(
    () => resolveMobileNavTabs(settings.mobileNavTabs),
    [settings.mobileNavTabs]
  );
  const [draftMobileTabs, setDraftMobileTabs] = React.useState<ModuleId[]>(resolvedMobileTabs);

  React.useEffect(() => {
    setDraftMobileTabs(resolvedMobileTabs);
  }, [resolvedMobileTabs]);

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

  const handleAddCustomCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCategoryError(null);
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    try {
      await addCustomCategory(catScope, trimmed);
      setNewCategoryName('');
      showTempStatus(t.settings.savedStatus, 2500);
    } catch (err) {
      setCategoryError(err instanceof Error ? err.message : 'Failed to add category');
    }
  };

  const handleUpdate = async (patch: Parameters<typeof updateAppSettings>[0]) => {
    try {
      await updateAppSettings(patch);
      const nextLang = (patch.language ?? settings.language) as AppLanguage;
      showTempStatus(getTranslations(nextLang).settings.savedStatus, 2500);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save preferences.');
    }
  };

  const handleToggleMobileTab = async (id: ModuleId) => {
    if (draftMobileTabs.includes(id)) {
      setDraftMobileTabs(draftMobileTabs.filter((tabId) => tabId !== id));
      return;
    }
    if (draftMobileTabs.length >= 4) {
      return;
    }
    const next = [...draftMobileTabs, id];
    setDraftMobileTabs(next);
    if (next.length === 4) {
      await handleUpdate({ mobileNavTabs: next });
    }
  };

  const handleResetMobileTabs = async () => {
    setDraftMobileTabs(DEFAULT_MOBILE_NAV_TABS);
    await handleUpdate({ mobileNavTabs: DEFAULT_MOBILE_NAV_TABS });
  };

  const handleConfirmClear = async () => {
    try {
      await clearAllUserData();
      setConfirmClearOpen(false);
      showTempStatus(t.settings.clearedStatus, 3000);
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
        setExportError(t.settings.passMinError);
        return;
      }
      if (trimmedPass !== exportConfirmPassword) {
        setExportError(t.settings.passMismatchError);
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
        showTempStatus(t.settings.exportEncryptedStatus, 4000);
      } else {
        triggerJsonDownload(`bion-backup-${today}.json`, payload);
        setExportDialogOpen(false);
        showTempStatus(t.settings.exportPlainStatus, 4000);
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
      const nextLang = (readyPayload.data.settings?.language ?? settings.language) as AppLanguage;
      const nextT = getTranslations(nextLang);
      showTempStatus(
        restoreMode === 'replace'
          ? nextT.settings.restoreReplacedStatus
          : nextT.settings.restoreMergedStatus,
        4000
      );
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to restore backup data.');
    } finally {
      setIsImporting(false);
    }
  };

  const themeOptions: Array<{ value: ThemeMode; label: string; icon: typeof Moon }> = [
    { value: 'dark', label: t.common.dark, icon: Moon },
    { value: 'light', label: t.common.light, icon: Sun },
    { value: 'system', label: t.common.system, icon: Monitor },
  ];

  const regionPresets: Array<{
    id: string;
    label: string;
    sublabel: string;
    timezone: string;
    currency: CurrencyCode;
    dateFormat: DateFormatMode;
  }> = [
    {
      id: 'en',
      label: t.settings.presetEnLabel,
      sublabel: t.settings.presetEnSub,
      timezone: 'America/New_York',
      currency: 'USD',
      dateFormat: 'en-US',
    },
    {
      id: 'my',
      label: t.settings.presetMyLabel,
      sublabel: t.settings.presetMySub,
      timezone: 'Asia/Yangon',
      currency: 'MMK',
      dateFormat: 'dd/MM/yyyy',
    },
    {
      id: 'ja',
      label: t.settings.presetJaLabel,
      sublabel: t.settings.presetJaSub,
      timezone: 'Asia/Tokyo',
      currency: 'JPY',
      dateFormat: 'ja-JP',
    },
  ];

  return (
    <div className="max-w-3xl space-y-5">
      {statusMessage ? (
        <div
          role="status"
          className="rounded-xl border border-blue-500/25 bg-blue-500/[0.08] px-4 py-2.5 text-xs font-medium text-blue-700 dark:text-blue-300"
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

      {/* Language */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Languages className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <CardTitle>{t.settings.languageCardTitle}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>{t.settings.appLanguageLabel}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = settings.language === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleUpdate({ language: opt.value })}
                    className={cn(
                      'min-h-[44px] flex items-center justify-between px-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.05]'
                    )}
                  >
                    <span>{opt.label}</span>
                    <span className="text-[11px] font-mono-num opacity-70">{opt.nativeHint}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {t.settings.appLanguageHint}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>{t.settings.appearanceCardTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>{t.settings.themeModeLabel}</Label>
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
                        ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.05]'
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
          <CardTitle>{t.settings.regionalCardTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label>{t.settings.quickPresetsLabel}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {regionPresets.map((preset) => {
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
                        ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.05]'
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
              <Label htmlFor="pref-date-format">{t.settings.dateFormatLabel}</Label>
              <Select
                id="pref-date-format"
                value={settings.dateFormat}
                onChange={(e) => handleUpdate({ dateFormat: e.target.value as DateFormatMode })}
              >
                <option value="en-US">{t.settings.dateFormatEn}</option>
                <option value="dd/MM/yyyy">{t.settings.dateFormatMy}</option>
                <option value="ja-JP">{t.settings.dateFormatJa}</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="pref-first-day">{t.settings.firstDayLabel}</Label>
              <Select
                id="pref-first-day"
                value={settings.firstDayOfWeek}
                onChange={(e) =>
                  handleUpdate({ firstDayOfWeek: e.target.value as FirstDayOfWeek })
                }
              >
                <option value="monday">{t.settings.monday}</option>
                <option value="sunday">{t.settings.sunday}</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="pref-currency">{t.settings.currencyLabel}</Label>
              <Select
                id="pref-currency"
                value={settings.currency}
                onChange={(e) =>
                  handleUpdate({ currency: e.target.value as CurrencyCode })
                }
              >
                <option value="USD">{t.settings.currencyUsd}</option>
                <option value="MMK">{t.settings.currencyMmk}</option>
                <option value="JPY">{t.settings.currencyJpy}</option>
              </Select>
            </div>

            <div>
              <Label htmlFor="pref-timezone">{t.settings.timezoneLabel}</Label>
              <Select
                id="pref-timezone"
                value={settings.timezone}
                onChange={(e) => handleUpdate({ timezone: e.target.value })}
              >
                <option value="America/New_York">{t.settings.tzEn}</option>
                <option value="Asia/Yangon">{t.settings.tzMy}</option>
                <option value="Asia/Tokyo">{t.settings.tzJa}</option>
              </Select>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
            <Label className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-rose-500" />
              <span>{t.settings.holidayCalendarsLabel}</span>
            </Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-1.5">
              {(
                [
                  { id: 'en', label: t.settings.holidayCountryEn, tag: t.calendar.countryShortEn },
                  { id: 'my', label: t.settings.holidayCountryMy, tag: t.calendar.countryShortMy },
                  { id: 'ja', label: t.settings.holidayCountryJa, tag: t.calendar.countryShortJa },
                ] as Array<{ id: HolidayCountry; label: string; tag: string }>
              ).map((item) => {
                const current = resolveHolidayCalendars(settings.holidayCalendars);
                const active = current.includes(item.id);
                const toggleCountry = () => {
                  const next = active
                    ? current.filter((c) => c !== item.id)
                    : ALL_HOLIDAY_COUNTRIES.filter((c) => c === item.id || current.includes(c));
                  void handleUpdate({ holidayCalendars: next });
                };
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={toggleCountry}
                    className={cn(
                      'min-h-[42px] flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-rose-500/60 bg-rose-50/80 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/12 dark:text-rose-200'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-400 dark:hover:bg-white/[0.05]'
                    )}
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="inline-flex items-center gap-1 shrink-0 font-mono-num text-[11px] font-bold">
                      {item.tag}
                      {active ? <Check className="h-3.5 w-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {t.settings.holidayCalendarsHint}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-white/[0.08] dark:bg-[#0c0e12] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <span className="text-slate-500 dark:text-slate-400">{t.settings.previewCalendarDate} </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {formatDisplayDate(today, settings.dateFormat, settings.timezone, settings.language)}
              </span>
            </div>
            <div className="space-y-0.5">
              <span className="text-slate-500 dark:text-slate-400">{t.settings.previewFinanceFormat} </span>
              <span className="font-mono-num font-semibold text-blue-600 dark:text-blue-400">
                {formatCurrency(12500, settings.currency)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Bottom Navigation Bar */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <CardTitle>{t.settings.mobileNavTitle}</CardTitle>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleResetMobileTabs()}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.settings.mobileNavResetBtn}</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.settings.mobileNavDesc}
            </p>
            <span className="font-mono-num text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">
              {draftMobileTabs.length}/4
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.settings.mobileNavSelectExactHint}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const slotIndex = draftMobileTabs.indexOf(item.id);
              const selected = slotIndex !== -1;
              const disabled = !selected && draftMobileTabs.length >= 4;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => void handleToggleMobileTab(item.id)}
                  className={cn(
                    'min-h-[44px] flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed',
                    selected
                      ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-300 dark:hover:bg-white/[0.05]'
                  )}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{t.nav[item.id].label}</span>
                  </span>
                  {selected ? (
                    <span className="font-mono-num text-xs font-bold shrink-0">
                      {slotIndex + 1}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Custom Categories Manager */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-slate-400" />
            <CardTitle>{t.settings.customCategoriesTitle}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.settings.customCategoriesDesc}
          </p>

          <form onSubmit={handleAddCustomCategory} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div className="sm:col-span-4">
              <Select
                aria-label={t.settings.customCategoriesTitle}
                value={catScope}
                onChange={(e) => {
                  setCatScope(e.target.value as CustomCategoryScope);
                  setCategoryError(null);
                }}
              >
                <option value="expense">{t.settings.scopeExpense}</option>
                <option value="income">{t.settings.scopeIncome}</option>
                <option value="event">{t.settings.scopeEvent}</option>
                <option value="task">{t.settings.scopeTask}</option>
                <option value="habit">{t.settings.scopeHabit}</option>
                <option value="goal">{t.settings.scopeGoal}</option>
              </Select>
            </div>
            <div className="sm:col-span-6">
              <Input
                type="text"
                value={newCategoryName}
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  if (categoryError) setCategoryError(null);
                }}
                placeholder={t.settings.customCategoryAddPlaceholder}
                aria-label={t.settings.customCategoryAddPlaceholder}
                maxLength={50}
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary" className="w-full min-h-[44px] sm:min-h-[40px]">
                <Plus className="h-3.5 w-3.5" />
                <span>{t.common.add}</span>
              </Button>
            </div>
          </form>

          {categoryError ? (
            <p className="text-xs text-red-500">{categoryError}</p>
          ) : null}

          <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
            {(settings.customCategories?.[catScope] ?? []).length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.settings.noCustomCategories}
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(settings.customCategories?.[catScope] ?? []).map((item) => (
                  <div
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => void removeCustomCategory(catScope, item)}
                      aria-label={`${t.common.delete} ${item}`}
                      className="p-0.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Local IndexedDB Storage & Backup */}
      <Card>
        <CardHeader>
          <CardTitle>{t.settings.storageCardTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.settings.storageDesc}
          </p>

          <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {t.settings.backupTitle}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.settings.backupDesc}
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
                <span>{t.settings.importRestore}</span>
              </Button>
              <Button variant="primary" size="sm" onClick={openExportDialog}>
                <Download className="h-3.5 w-3.5" />
                <span>{t.settings.exportBackup}</span>
              </Button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {t.settings.clearAllTitle}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.settings.clearAllDesc}
              </p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setConfirmClearOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.settings.clearDataBtn}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Export Backup Dialog */}
      <Dialog
        open={exportDialogOpen}
        onClose={() => setExportDialogOpen(false)}
        title={t.settings.exportDialogTitle}
        description={t.settings.exportDialogDesc}
      >
        <form onSubmit={handleExportBackup} className="space-y-4">
          {exportError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {exportError}
            </div>
          ) : null}

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-white/[0.08] dark:bg-[#0c0e12] p-3 text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <p className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>{t.settings.encryptionBoxTitle}</span>
            </p>
            <p>
              {t.settings.encryptionBoxDesc}
            </p>
          </div>

          <div>
            <Label htmlFor="export-backup-pass">{t.settings.exportPassLabel}</Label>
            <div className="relative">
              <Input
                id="export-backup-pass"
                type={showExportPassword ? 'text' : 'password'}
                value={exportPassword}
                onChange={(e) => setExportPassword(e.target.value)}
                placeholder={t.settings.exportPassPlaceholder}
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
              <Label htmlFor="export-backup-pass-confirm">{t.settings.exportPassConfirmLabel}</Label>
              <Input
                id="export-backup-pass-confirm"
                type={showExportPassword ? 'text' : 'password'}
                value={exportConfirmPassword}
                onChange={(e) => setExportConfirmPassword(e.target.value)}
                placeholder={t.settings.exportPassConfirmPlaceholder}
                autoComplete="new-password"
              />
              <p className="mt-1.5 text-[11px] text-amber-600 dark:text-amber-400">
                {t.settings.exportPassWarning}
              </p>
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setExportDialogOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={isExporting}>
              <Download className="h-3.5 w-3.5" />
              <span>
                {isExporting
                  ? t.settings.preparing
                  : exportPassword.length > 0
                    ? t.settings.exportEncryptedBtn
                    : t.settings.exportPlainBtn}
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
        title={pendingEnvelope ? t.settings.unlockTitle : t.settings.restoreTitle}
        description={importFileName ? `${t.settings.selectedFilePrefix} ${importFileName}` : undefined}
      >
        {pendingEnvelope ? (
          <form onSubmit={handleUnlockEncryptedBackup} className="space-y-4">
            {importError ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                {importError}
              </div>
            ) : null}

            <p className="text-xs text-slate-600 dark:text-slate-400">
              {t.settings.unlockDesc}
            </p>

            <div>
              <Label htmlFor="import-decrypt-pass">{t.settings.backupPassLabel}</Label>
              <div className="relative">
                <Input
                  id="import-decrypt-pass"
                  type={showDecryptPassword ? 'text' : 'password'}
                  value={decryptPassword}
                  onChange={(e) => setDecryptPassword(e.target.value)}
                  placeholder={t.settings.backupPassPlaceholder}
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
                {t.common.cancel}
              </Button>
              <Button type="submit" disabled={isImporting}>
                <Lock className="h-3.5 w-3.5" />
                <span>{isImporting ? t.settings.decrypting : t.settings.unlockPreviewBtn}</span>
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

            <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] p-3.5 space-y-2.5">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.settings.backupContentsPrefix} {readyPayload.exportedAt.slice(0, 10)})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
                <div>
                  <span className="text-slate-500">{t.settings.statEvents}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.events.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statTasks}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.tasks.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statStudyLogs}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.studySessions.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statHabits}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.habits.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t.nav.finance.mobileLabel}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.transactions.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statRecurring}:</span>{' '}
                  <span className="font-semibold">
                    {readyPayload.data.recurringTransactions?.length ?? 0}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statSavings}:</span>{' '}
                  <span className="font-semibold">
                    {readyPayload.data.savingsGoals?.length ?? 0} /{' '}
                    {readyPayload.data.savingEntries?.length ?? 0}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statJournal}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.journalEntries.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statGoals}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.goals.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statProjects}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.projects.length}</span>
                </div>
                <div>
                  <span className="text-slate-500">{t.settings.statReminders}:</span>{' '}
                  <span className="font-semibold">{readyPayload.data.reminders?.length ?? 0}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t.settings.restoreModeLabel}</Label>
              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] p-3 cursor-pointer">
                <input
                  type="radio"
                  name="restore-mode"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                />
                <div className="text-xs">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {t.settings.restoreReplaceTitle}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {t.settings.restoreReplaceDesc}
                  </p>
                </div>
              </label>

              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] p-3 cursor-pointer">
                <input
                  type="radio"
                  name="restore-mode"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500"
                />
                <div className="text-xs">
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    {t.settings.restoreMergeTitle}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {t.settings.restoreMergeDesc}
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
                {t.common.cancel}
              </Button>
              <Button
                variant="primary"
                disabled={isImporting}
                onClick={() => void handleConfirmRestore()}
              >
                {isImporting ? t.settings.restoring : t.settings.restoreBtn}
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title={t.settings.clearDialogTitle}
        description={t.settings.clearDialogDesc}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={() => setConfirmClearOpen(false)}>
            {t.common.cancel}
          </Button>
          <Button variant="danger" onClick={handleConfirmClear}>
            {t.settings.deleteEverythingBtn}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
