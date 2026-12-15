import * as React from 'react';
import { Moon, Settings, Sparkles, Sun, Trash2 } from 'lucide-react';
import { PWAInstallButton } from '@/src/components/pwa/PWAInstallButton';
import {
  clearDemoData,
  getWorkspaceDataState,
  loadDemoData,
  updateAppSettings,
} from '@/src/db/database';
import { useLiveQuery } from '@/src/hooks/useLiveQuery';
import { getTranslations } from '@/src/lib/i18n';
import { formatDisplayDate, getTodayDateString } from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type { AppSettings, ThemeMode } from '@/src/types/models';

interface TopBarProps {
  settings: AppSettings;
}

export function TopBar({ settings }: TopBarProps) {
  const activeModule = useAppStore((s) => s.activeModule);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const t = getTranslations(settings.language);
  const [demoBusy, setDemoBusy] = React.useState(false);

  const { data: workspaceState, isLoading: workspaceLoading } = useLiveQuery(
    () => getWorkspaceDataState(),
    []
  );

  const currentLabel = t.nav[activeModule].label;
  const todayStr = getTodayDateString(settings.timezone);
  const formattedToday = formatDisplayDate(
    todayStr,
    settings.dateFormat,
    settings.timezone,
    settings.language
  );

  const isCurrentlyDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleToggleTheme = async () => {
    const next: ThemeMode = isCurrentlyDark ? 'light' : 'dark';
    await updateAppSettings({ theme: next });
  };

  const hasDemoData = workspaceState?.hasDemoData ?? false;
  const showTryDemo = !workspaceLoading && (workspaceState?.totalRecords ?? 0) === 0;

  const handleTryDemo = async () => {
    if (demoBusy) return;
    setDemoBusy(true);
    try {
      await loadDemoData(settings);
    } finally {
      setDemoBusy(false);
    }
  };

  const handleClearDemo = async () => {
    if (demoBusy) return;
    setDemoBusy(true);
    try {
      await clearDemoData();
    } finally {
      setDemoBusy(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 min-h-12 md:min-h-14 pt-[env(safe-area-inset-top)] border-b border-slate-200/80 bg-[#f6f7f8] dark:border-white/[0.07] dark:bg-[#090a0e] px-4 md:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setActiveModule('dashboard')}
          className="md:hidden inline-flex items-center gap-2 font-display text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/pwa-192x192.png"
            alt=""
            className="h-6 w-6 rounded-md object-cover ring-1 ring-black/10 dark:ring-white/10 shrink-0"
          />
          <span>{t.common.appName}</span>
        </button>
        <span className="md:hidden text-slate-300 dark:text-white/15" aria-hidden="true">
          /
        </span>
        <h1 className="font-display text-sm md:text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100 truncate">
          {currentLabel}
        </h1>
        <span className="hidden lg:inline-block text-slate-300 dark:text-white/20" aria-hidden="true">
          ·
        </span>
        <span className="hidden lg:inline-block text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
          {formattedToday}
        </span>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {hasDemoData ? (
          <button
            type="button"
            disabled={demoBusy}
            onClick={() => void handleClearDemo()}
            aria-label={t.common.clearDemoTitle}
            title={t.common.clearDemoTitle}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-500/15 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" />
            <span>{t.common.clearDemo}</span>
          </button>
        ) : showTryDemo ? (
          <button
            type="button"
            disabled={demoBusy}
            onClick={() => void handleTryDemo()}
            aria-label={t.common.tryDemoTitle}
            title={t.common.tryDemoTitle}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-blue-500/35 bg-blue-500/10 px-2.5 text-xs font-medium text-blue-600 hover:bg-blue-500/15 dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/25 disabled:opacity-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>{t.common.tryDemo}</span>
          </button>
        ) : null}

        <PWAInstallButton variant="topbar" language={settings.language} />

        <button
          type="button"
          onClick={handleToggleTheme}
          aria-label={isCurrentlyDark ? t.common.switchThemeToLight : t.common.switchThemeToDark}
          title={isCurrentlyDark ? t.common.switchThemeToLight : t.common.switchThemeToDark}
          className="hidden sm:inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
        >
          {isCurrentlyDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('settings')}
          aria-label={t.nav.settings.label}
          className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
