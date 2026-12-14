import * as React from 'react';
import { Check, Menu, Moon, RotateCcw, SlidersHorizontal, Sun, X } from 'lucide-react';
import { updateAppSettings } from '@/src/db/database';
import { getTranslations } from '@/src/lib/i18n';
import {
  DEFAULT_MOBILE_NAV_TABS,
  NAV_ITEM_MAP,
  NAV_ITEMS,
  getMoreDrawerModules,
  resolveMobileNavTabs,
} from '@/src/lib/navigation';
import { cn } from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type { AppLanguage, ModuleId, ThemeMode } from '@/src/types/models';

interface MobileNavProps {
  currentTheme: ThemeMode;
  language?: AppLanguage;
  mobileNavTabs?: ModuleId[];
}

export function MobileNav({
  currentTheme,
  language = 'en',
  mobileNavTabs,
}: MobileNavProps) {
  const activeModule = useAppStore((s) => s.activeModule);
  const mobileMoreOpen = useAppStore((s) => s.mobileMoreOpen);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const setMobileMoreOpen = useAppStore((s) => s.setMobileMoreOpen);
  const t = getTranslations(language);

  const primaryTabIds = React.useMemo(
    () => resolveMobileNavTabs(mobileNavTabs),
    [mobileNavTabs]
  );
  const moreDrawerModules = React.useMemo(
    () => getMoreDrawerModules(primaryTabIds),
    [primaryTabIds]
  );

  const [isCustomizing, setIsCustomizing] = React.useState(false);
  const [draftTabs, setDraftTabs] = React.useState<ModuleId[]>(primaryTabIds);

  React.useEffect(() => {
    if (!mobileMoreOpen) {
      setIsCustomizing(false);
    }
  }, [mobileMoreOpen]);

  React.useEffect(() => {
    if (!isCustomizing) {
      setDraftTabs(primaryTabIds);
    }
  }, [primaryTabIds, isCustomizing]);

  const isMoreModuleActive = moreDrawerModules.some((m) => m.id === activeModule);

  const isCurrentlyDark =
    currentTheme === 'dark' ||
    (currentTheme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const handleToggleTheme = async () => {
    const nextTheme: ThemeMode = isCurrentlyDark ? 'light' : 'dark';
    await updateAppSettings({ theme: nextTheme });
  };

  const handleToggleDraftTab = async (id: ModuleId) => {
    if (draftTabs.includes(id)) {
      setDraftTabs(draftTabs.filter((tabId) => tabId !== id));
      return;
    }
    if (draftTabs.length >= 4) {
      return;
    }
    const next = [...draftTabs, id];
    setDraftTabs(next);
    if (next.length === 4) {
      await updateAppSettings({ mobileNavTabs: next });
    }
  };

  const handleResetTabs = async () => {
    setDraftTabs(DEFAULT_MOBILE_NAV_TABS);
    await updateAppSettings({ mobileNavTabs: DEFAULT_MOBILE_NAV_TABS });
  };

  const bottomTabs: Array<{ id: ModuleId | 'more'; icon: typeof Menu }> = [
    ...primaryTabIds.map((id) => ({
      id,
      icon: NAV_ITEM_MAP[id].icon,
    })),
    { id: 'more', icon: Menu },
  ];

  return (
    <>
      {mobileMoreOpen ? (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label={t.common.allModules}
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileMoreOpen(false)}
            aria-hidden="true"
          />
          <div
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-slate-200 bg-white dark:border-white/[0.09] dark:bg-[#111318] px-4 pt-2 pb-6 pb-safe shadow-2xl"
          >
            <div className="mx-auto my-2 h-1 w-10 rounded-full bg-slate-300 dark:bg-white/20" />
            <div className="flex items-center justify-between gap-2 py-2 mb-2">
              <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {isCustomizing ? t.settings.mobileNavTitle : t.common.allModules}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {isCustomizing ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleResetTabs()}
                      className="min-h-[38px] inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-white/[0.1] px-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.settings.mobileNavResetBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={draftTabs.length !== 4}
                      onClick={() => setIsCustomizing(false)}
                      className="min-h-[38px] inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{t.settings.mobileNavDoneBtn}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftTabs(primaryTabIds);
                        setIsCustomizing(true);
                      }}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/[0.1] px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer whitespace-nowrap"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      <span>{t.settings.mobileNavCustomizeBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileMoreOpen(false)}
                      aria-label={t.common.close}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06] cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {isCustomizing ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <p className="leading-snug">{t.settings.mobileNavSelectExactHint}</p>
                  <span className="font-mono-num font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                    {draftTabs.length}/4
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const slotIndex = draftTabs.indexOf(item.id);
                    const selected = slotIndex !== -1;
                    const disabled = !selected && draftTabs.length >= 4;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => void handleToggleDraftTab(item.id)}
                        className={cn(
                          'min-h-[50px] flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed',
                          selected
                            ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200'
                            : 'border-slate-200/80 bg-slate-50/70 text-slate-800 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-200'
                        )}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{t.nav[item.id].mobileLabel}</span>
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
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  {moreDrawerModules.map((item) => {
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
                            ? 'border-blue-500/40 bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300'
                            : 'border-slate-200/80 bg-slate-50/70 text-slate-800 dark:border-white/[0.07] dark:bg-white/[0.03] dark:text-slate-200'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{t.nav[item.id].label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.07]">
                  <button
                    type="button"
                    onClick={handleToggleTheme}
                    className="w-full min-h-[44px] flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-white/[0.08] px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <span>{t.common.appearance}</span>
                    <span className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      {isCurrentlyDark ? (
                        <>
                          <Moon className="h-4 w-4" />
                          {currentTheme === 'system' ? t.common.systemDark : t.common.dark}
                        </>
                      ) : (
                        <>
                          <Sun className="h-4 w-4" />
                          {currentTheme === 'system' ? t.common.systemLight : t.common.light}
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}

      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-slate-200/80 bg-white/90 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0d0f14]/90 pb-safe"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.id === 'more'
                ? mobileMoreOpen || isMoreModuleActive
                : activeModule === tab.id && !mobileMoreOpen;
            const tabLabel = tab.id === 'more' ? t.common.more : t.nav[tab.id].mobileLabel;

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
                  'relative min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer px-0.5',
                  isActive
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400'
                )}
              >
                {isActive ? (
                  <span
                    className="absolute top-0 h-0.5 w-6 rounded-full bg-blue-600 dark:bg-blue-400"
                    aria-hidden="true"
                  />
                ) : null}
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate max-w-full">{tabLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
