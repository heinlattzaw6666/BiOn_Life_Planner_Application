import { BarChart3, Calendar, CheckSquare, Home, Menu, Moon, Sun, X } from 'lucide-react';
import { updateAppSettings } from '@/src/db/database';
import { MORE_DRAWER_MODULES } from '@/src/lib/navigation';
import { cn } from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type { ModuleId, ThemeMode } from '@/src/types/models';

interface MobileNavProps {
  currentTheme: ThemeMode;
}

const PRIMARY_TABS: Array<{
  id: ModuleId | 'more';
  label: string;
  icon: typeof Home;
}> = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'analytics', label: 'Progress', icon: BarChart3 },
  { id: 'more', label: 'More', icon: Menu },
];

export function MobileNav({ currentTheme }: MobileNavProps) {
  const activeModule = useAppStore((s) => s.activeModule);
  const mobileMoreOpen = useAppStore((s) => s.mobileMoreOpen);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const setMobileMoreOpen = useAppStore((s) => s.setMobileMoreOpen);

  const isMoreModuleActive = MORE_DRAWER_MODULES.some((m) => m.id === activeModule);

  const isCurrentlyDark =
    currentTheme === 'dark' ||
    (currentTheme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleToggleTheme = async () => {
    const nextTheme: ThemeMode = isCurrentlyDark ? 'light' : 'dark';
    await updateAppSettings({ theme: nextTheme });
  };

  return (
    <>
      {mobileMoreOpen ? (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="More modules"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMoreOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full rounded-t-3xl border-t border-slate-200 bg-white dark:border-[#232836] dark:bg-[#12151c] px-4 pt-2 pb-6 pb-safe shadow-2xl">
            <div className="mx-auto my-2 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
            <div className="flex items-center justify-between py-2 mb-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                All Modules
              </span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                aria-label="Close menu"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#1b202b] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {MORE_DRAWER_MODULES.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveModule(item.id)}
                    className={cn(
                      'min-h-[52px] flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-indigo-500/40 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300'
                        : 'border-slate-200/90 bg-slate-50/70 text-slate-800 dark:border-[#232836] dark:bg-[#161a24] dark:text-slate-200'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-[#232836]">
              <button
                type="button"
                onClick={handleToggleTheme}
                className="w-full min-h-[44px] flex items-center justify-between rounded-xl border border-slate-200/90 dark:border-[#232836] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <span>Appearance</span>
                <span className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {isCurrentlyDark ? (
                    <>
                      <Moon className="h-4 w-4" />
                      {currentTheme === 'system' ? 'System (Dark)' : 'Dark'}
                    </>
                  ) : (
                    <>
                      <Sun className="h-4 w-4" />
                      {currentTheme === 'system' ? 'System (Light)' : 'Light'}
                    </>
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-slate-200/90 bg-white/95 backdrop-blur-md dark:border-[#232836] dark:bg-[#0f1218]/95 pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.id === 'more'
                ? mobileMoreOpen || isMoreModuleActive
                : activeModule === tab.id && !mobileMoreOpen;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === 'more') {
                    setMobileMoreOpen(!mobileMoreOpen);
                  } else {
                    setActiveModule(tab.id);
                  }
                }}
                aria-current={isActive && tab.id !== 'more' ? 'page' : undefined}
                className={cn(
                  'min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer',
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
