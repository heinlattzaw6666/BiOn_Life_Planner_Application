import { Moon, Plus, Sun } from 'lucide-react';
import { PWAInstallButton } from '@/src/components/pwa/PWAInstallButton';
import { Button } from '@/src/components/ui/Button';
import { updateAppSettings } from '@/src/db/database';
import { NAV_ITEMS } from '@/src/lib/navigation';
import { formatDisplayDate, getTodayDateString } from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type { AppSettings, ThemeMode } from '@/src/types/models';

interface TopBarProps {
  settings: AppSettings;
}

export function TopBar({ settings }: TopBarProps) {
  const activeModule = useAppStore((s) => s.activeModule);
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeModule) ?? NAV_ITEMS[0];
  const todayStr = getTodayDateString(settings.timezone);
  const formattedToday = formatDisplayDate(todayStr, settings.dateFormat, settings.timezone);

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
    <header className="sticky top-0 z-30 min-h-11 md:min-h-14 pt-[env(safe-area-inset-top)] border-b border-slate-200/90 bg-white/90 backdrop-blur-md dark:border-[#232836] dark:bg-[#0b0d11]/90 px-4 md:px-6 flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setActiveModule('dashboard')}
          className="md:hidden inline-flex items-center gap-1.5 font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/pwa-192x192.png"
            alt=""
            className="h-5 w-5 rounded-md object-cover shrink-0"
          />
          <span>BiOn</span>
        </button>
        <span className="md:hidden text-slate-300 dark:text-slate-700" aria-hidden="true">
          /
        </span>
        <h1 className="text-sm md:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
          {currentNav.label}
        </h1>
        <span className="hidden lg:inline-block text-slate-300 dark:text-slate-700" aria-hidden="true">
          ·
        </span>
        <span className="hidden lg:inline-block text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
          {formattedToday} ({settings.timezone})
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <PWAInstallButton variant="topbar" />

        <button
          type="button"
          onClick={handleToggleTheme}
          aria-label={`Switch to ${isCurrentlyDark ? 'light' : 'dark'} theme`}
          title={`Switch to ${isCurrentlyDark ? 'light' : 'dark'} theme`}
          className="hidden sm:inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-slate-200/90 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-[#232836] dark:text-slate-300 dark:hover:bg-[#181c26] transition-colors cursor-pointer"
        >
          {isCurrentlyDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <Button
          size="sm"
          onClick={() => openQuickAdd('task')}
          className="hidden md:inline-flex"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Item</span>
        </Button>

        <button
          type="button"
          onClick={() => setActiveModule('settings')}
          className="md:hidden text-xs font-medium text-slate-600 dark:text-slate-300 min-h-[44px] px-2 inline-flex items-center whitespace-nowrap cursor-pointer"
        >
          {settings.currency}
        </button>
      </div>
    </header>
  );
}
