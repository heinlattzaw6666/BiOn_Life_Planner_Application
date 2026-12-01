import { PanelLeftClose, PanelLeftOpen, Plus } from 'lucide-react';
import { NAV_ITEMS } from '@/src/lib/navigation';
import { cn } from '@/src/lib/utils';
import { useAppStore } from '@/src/stores/useAppStore';

export function Sidebar() {
  const activeModule = useAppStore((s) => s.activeModule);
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        'hidden md:flex flex-col shrink-0 border-r border-slate-200/90 bg-white dark:border-[#232836] dark:bg-[#0f1218] transition-[width] duration-200 ease-out h-dvh sticky top-0',
        sidebarCollapsed ? 'w-[68px]' : 'w-[240px]'
      )}
    >
      <div
        className={cn(
          'flex items-center h-14 px-4 border-b border-slate-200/80 dark:border-[#232836]',
          sidebarCollapsed ? 'justify-center' : 'justify-between'
        )}
      >
        {!sidebarCollapsed ? (
          <button
            type="button"
            onClick={() => setActiveModule('dashboard')}
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/pwa-192x192.png"
              alt=""
              className="h-6 w-6 rounded-md object-cover shrink-0"
            />
            <span>BiOn</span>
          </button>
        ) : null}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#181c26] dark:hover:text-slate-100 transition-colors cursor-pointer"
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
          aria-label="Quick Add"
          className={cn(
            'w-full min-h-[38px] inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0',
            sidebarCollapsed ? 'px-0' : 'px-3'
          )}
        >
          <Plus className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed ? <span>Quick Add</span> : null}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-1 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveModule(item.id)}
              title={sidebarCollapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'w-full min-h-[40px] flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap',
                sidebarCollapsed ? 'justify-center px-0' : 'justify-start',
                isActive
                  ? 'bg-slate-100 text-slate-950 dark:bg-[#1a1f2b] dark:text-white'
                  : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#151923] dark:hover:text-slate-100'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
                )}
              />
              {!sidebarCollapsed ? <span className="truncate">{item.label}</span> : null}
            </button>
          );
        })}
      </nav>

      {!sidebarCollapsed ? (
        <div className="px-4 py-3 border-t border-slate-200/80 dark:border-[#232836] text-xs text-slate-500 dark:text-slate-400">
          Local Workspace · Offline Ready
        </div>
      ) : null}
    </aside>
  );
}
