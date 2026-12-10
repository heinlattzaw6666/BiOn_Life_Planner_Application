import { Moon, Settings, Sun } from 'lucide-react';
import { PWAInstallButton } from '@/src/components/pwa/PWAInstallButton';
import { updateAppSettings } from '@/src/db/database';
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

  return (
    <header className="sticky top-0 z-30 min-h-12 md:min-h-14 pt-[env(safe-area-inset-top)] border-b border-slate-200/80 bg-[#f6f7f8] dark:border-white/[0.07] dark:bg-[#090a0e] px-4 md:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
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

      <div className="flex items-center gap-2 shrink-0">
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
