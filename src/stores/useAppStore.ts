import { create } from 'zustand';
import type { ModuleId } from '@/src/types/models';

export type QuickAddTab = 'task' | 'event' | 'transaction';

interface AppState {
  activeModule: ModuleId;
  sidebarCollapsed: boolean;
  quickAddOpen: boolean;
  quickAddTab: QuickAddTab;
  mobileMoreOpen: boolean;
  setActiveModule: (module: ModuleId) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  openQuickAdd: (tab?: QuickAddTab) => void;
  closeQuickAdd: () => void;
  setQuickAddTab: (tab: QuickAddTab) => void;
  setMobileMoreOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeModule: 'dashboard',
  sidebarCollapsed: false,
  quickAddOpen: false,
  quickAddTab: 'task',
  mobileMoreOpen: false,
  setActiveModule: (module) => set({ activeModule: module, mobileMoreOpen: false }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  openQuickAdd: (tab = 'task') => set({ quickAddOpen: true, quickAddTab: tab }),
  closeQuickAdd: () => set({ quickAddOpen: false }),
  setQuickAddTab: (tab) => set({ quickAddTab: tab }),
  setMobileMoreOpen: (open) => set({ mobileMoreOpen: open }),
}));
