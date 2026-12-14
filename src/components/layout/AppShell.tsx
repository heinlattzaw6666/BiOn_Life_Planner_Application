import * as React from 'react';
import { Plus } from 'lucide-react';
import { MobileNav } from '@/src/components/layout/MobileNav';
import { QuickAddDialog } from '@/src/components/layout/QuickAddDialog';
import { Sidebar } from '@/src/components/layout/Sidebar';
import { TopBar } from '@/src/components/layout/TopBar';
import { OfflineIndicator } from '@/src/components/pwa/OfflineIndicator';
import { getTranslations } from '@/src/lib/i18n';
import { useAppStore } from '@/src/stores/useAppStore';
import type { AppSettings } from '@/src/types/models';

interface AppShellProps {
  settings: AppSettings;
  children: React.ReactNode;
}

export function AppShell({ settings, children }: AppShellProps) {
  const openQuickAdd = useAppStore((s) => s.openQuickAdd);
  const t = getTranslations(settings.language);

  return (
    <div className="min-h-dvh flex bg-[#f6f7f8] text-slate-900 dark:bg-[#090a0e] dark:text-slate-100">
      <Sidebar language={settings.language} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar settings={settings} />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-12">
          {children}
        </main>
      </div>

      {/* Floating Quick Add FAB for ergonomic one-hand mobile access */}
      <button
        type="button"
        onClick={() => openQuickAdd('task')}
        aria-label={t.common.quickAdd}
        className="md:hidden fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 h-12 w-12 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700 active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
      >
        <Plus className="h-5 w-5" />
      </button>

      <MobileNav
        currentTheme={settings.theme}
        language={settings.language}
        mobileNavTabs={settings.mobileNavTabs}
      />
      <QuickAddDialog settings={settings} />
      <OfflineIndicator language={settings.language} />
    </div>
  );
}
