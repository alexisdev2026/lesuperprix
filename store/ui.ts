import { create } from "zustand";

interface UIStore {
  cartOpen: boolean;
  openCart:  () => void;
  closeCart: () => void;
  chatOpen: boolean;
  openChat:  () => void;
  closeChat: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  cartOpen:  false,
  openCart:  () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),
  chatOpen:  false,
  openChat:  () => set({ chatOpen: true }),
  closeChat: () => set({ chatOpen: false }),
}));
