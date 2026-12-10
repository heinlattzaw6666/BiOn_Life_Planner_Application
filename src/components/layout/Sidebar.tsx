import { PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react';
import { getTranslations } from '@/src/lib/i18n';
import { NAV_ITEMS } from '@/src/lib/navigation';
import { cn } from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';
import type { AppLanguage, ModuleId } from '@/src/types/models';

interface SidebarProps {
  language?: AppLanguage;
}

const CORE_PLANNING_IDS: ModuleId[] = ['dashboard', 'calendar', 'tasks', 'study'];
const LIFE_TRACKING_IDS: ModuleId[] = ['finance', 'habits', 'journal', 'goals', 'analytics'];

export function Sidebar({ language = 'en' }: SidebarProps) {
  const activeModule = useAppStore((s) => s.activeModule);
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);
  const t = getTranslations(language);

  const coreItems = NAV_ITEMS.filter((item) => CORE_PLANNING_IDS.includes(item.id));
  const lifeItems = NAV_ITEMS.filter((item) => LIFE_TRACKING_IDS.includes(item.id));
  const settingsItem = NAV_ITEMS.find((item) => item.id === 'settings');

  const renderNavItem = (item: (typeof NAV_ITEMS)[number]) => {
    const Icon = item.icon;
    const isActive = activeModule === item.id;
    const itemLabel = t.nav[item.id].label;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveModule(item.id)}
        title={sidebarCollapsed ? itemLabel : undefined}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'w-full min-h-[38px] flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap',
          sidebarCollapsed ? 'justify-center px-0' : 'justify-start',
          isActive
            ? 'bg-white text-slate-950 shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80 dark:bg-white/[0.08] dark:text-white dark:ring-white/[0.08] dark:shadow-none'
            : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-slate-100'
        )}
      >
        <Icon
          className={cn(
            'h-4 w-4 shrink-0 transition-colors duration-200',
            isActive
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 dark:text-slate-400'
          )}
        />
        {!sidebarCollapsed ? <span className="truncate">{itemLabel}</span> : null}
      </button>
    );
  };

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        'hidden md:flex flex-col shrink-0 border-r border-slate-200/80 bg-[#fbfbfc] dark:border-white/[0.07] dark:bg-[#0d0f14] transition-[width] duration-200 ease-out h-dvh sticky top-0',
        sidebarCollapsed ? 'w-[72px]' : 'w-[244px]'
      )}
    >
      <div
        className={cn(
          'flex items-center h-14 px-4 border-b border-slate-200/70 dark:border-white/[0.06]',
          sidebarCollapsed ? 'justify-center' : 'justify-between'
        )}
      >
        {!sidebarCollapsed ? (
          <button
            type="button"
            onClick={() => setActiveModule('dashboard')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/pwa-192x192.png"
              alt=""
              className="h-7 w-7 rounded-lg object-cover ring-1 ring-black/10 dark:ring-white/10 shrink-0"
            />
            <span>{t.common.appName}</span>
          </button>
        ) : null}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? t.common.expandSidebar : t.common.collapseSidebar}
          title={sidebarCollapsed ? t.common.expandSidebar : t.common.collapseSidebar}
          className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-slate-100 transition-colors cursor-pointer"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="p-3">
        <button
          type="button"
          onClick={() => openQuickAdd('task')}
          aria-label={t.common.quickAdd}
          className={cn(
            'w-full min-h-[38px] inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 shadow-xs shadow-blue-600/20 text-[13px] font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0',
            sidebarCollapsed ? 'px-0' : 'px-3'
          )}
        >
          <Plus className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed ? <span>{t.common.quickAdd}</span> : null}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-4">
        <div className="space-y-0.5">{coreItems.map(renderNavItem)}</div>

        <div className="border-t border-slate-200/70 dark:border-white/[0.06] pt-3 space-y-0.5">
          {lifeItems.map(renderNavItem)}
        </div>
      </nav>

      {settingsItem ? (
        <div className="p-3 border-t border-slate-200/70 dark:border-white/[0.06]">
          {renderNavItem(settingsItem)}
        </div>
      ) : null}
    </aside>
  );
}
