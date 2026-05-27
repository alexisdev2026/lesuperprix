import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, Product } from "@/types";

// Ofonanci CI — Cash à la livraison uniquement
// Aucune autre méthode de paiement prévue

interface CartStore {
  items: CartItem[];
  couponCode?: string;
  discount: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  applyCoupon: (code: string) => boolean;
  clearCart: () => void;
  subtotal: () => number;
  shipping: () => number;
  total: () => number;
  itemCount: () => number;
}

const SHIPPING_THRESHOLD = 5000;
const SHIPPING_FEE = 1500;

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: undefined,
      discount: 0,

      addItem: (product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.product.id === product.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, { product, quantity }] };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.product.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.product.id === productId ? { ...i, quantity } : i
          ),
        }));
      },

      applyCoupon: (code) => {
        // TODO: validate against API /api/coupons/validate
        const validCoupons: Record<string, number> = {
          BIENVENUECI: 10,
          OFONANCI10: 10,
          FLASH20: 20,
        };
        const pct = validCoupons[code.toUpperCase()];
        if (pct) {
          const disc = Math.round((get().subtotal() * pct) / 100);
          set({ couponCode: code, discount: Math.min(disc, 5000) });
          return true;
        }
        return false;
      },

      clearCart: () => set({ items: [], couponCode: undefined, discount: 0 }),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),

      shipping: () => (get().subtotal() >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE),

      total: () => get().subtotal() + get().shipping() - get().discount,

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "ofonanci-cart" }
  )
);
