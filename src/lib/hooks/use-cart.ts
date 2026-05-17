'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LocalCartItem, CartState } from '@/types';

interface CartStore extends CartState {
  addItem: (item: LocalCartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
}

function calculateTotals(items: LocalCartItem[]) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { subtotal, total: subtotal, itemCount };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      total: 0,
      subtotal: 0,
      itemCount: 0,

      addItem: (newItem) =>
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) => i.variantId === newItem.variantId
          );

          let items: LocalCartItem[];
          if (existingIndex >= 0) {
            items = state.items.map((item, idx) =>
              idx === existingIndex
                ? { ...item, quantity: item.quantity + newItem.quantity }
                : item
            );
          } else {
            items = [...state.items, newItem];
          }

          return { items, ...calculateTotals(items) };
        }),

      removeItem: (variantId) =>
        set((state) => {
          const items = state.items.filter((i) => i.variantId !== variantId);
          return { items, ...calculateTotals(items) };
        }),

      updateQuantity: (variantId, quantity) =>
        set((state) => {
          const items =
            quantity <= 0
              ? state.items.filter((i) => i.variantId !== variantId)
              : state.items.map((item) =>
                  item.variantId === variantId ? { ...item, quantity } : item
                );
          return { items, ...calculateTotals(items) };
        }),

      clearCart: () =>
        set({ items: [], total: 0, subtotal: 0, itemCount: 0 }),
    }),
    {
      name: 'bpl-cart',
    }
  )
);
