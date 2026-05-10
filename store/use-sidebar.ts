import { create } from "zustand";

type SidebarState = {
  openMobile: boolean;
  collapsed: boolean;
  setOpenMobile: (v: boolean) => void;
  toggleCollapsed: () => void;
};

export const useSidebar = create<SidebarState>((set) => ({
  openMobile: false,
  collapsed: false,
  setOpenMobile: (v) => set({ openMobile: v }),
  toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
}));
