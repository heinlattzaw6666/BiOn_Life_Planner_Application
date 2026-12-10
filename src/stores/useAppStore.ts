import { create } from 'zustand';
import type { ModuleId } from '@/src/types/models';

export type QuickAddTab = 'task' | 'event' | 'reminder' | 'transaction';

interface AppState {
  activeModule: ModuleId;
  sidebarCollapsed: boolean;
  quickAddOpen: boolean;
  quickAddTab: QuickAddTab;
  remindersModalOpen: boolean;
  mobileMoreOpen: boolean;
  setActiveModule: (module: ModuleId) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  openQuickAdd: (tab?: QuickAddTab) => void;
  closeQuickAdd: () => void;
  setQuickAddTab: (tab: QuickAddTab) => void;
  openRemindersModal: () => void;
  closeRemindersModal: () => void;
  setMobileMoreOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  activeModule: 'dashboard',
  sidebarCollapsed: false,
  quickAddOpen: false,
  quickAddTab: 'task',
  remindersModalOpen: false,
  mobileMoreOpen: false,
  setActiveModule: (module) => set({ activeModule: module, mobileMoreOpen: false }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  openQuickAdd: (tab = 'task') => set({ quickAddOpen: true, quickAddTab: tab }),
  closeQuickAdd: () => set({ quickAddOpen: false }),
  setQuickAddTab: (tab) => set({ quickAddTab: tab }),
  openRemindersModal: () => set({ remindersModalOpen: true }),
  closeRemindersModal: () => set({ remindersModalOpen: false }),
  setMobileMoreOpen: (open) => set({ mobileMoreOpen: open }),
}));
