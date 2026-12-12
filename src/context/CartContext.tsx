"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartItem, MenuItem } from "@/lib/types";

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  tax: number;
  grandTotal: number;
  addItem: (menuItem: MenuItem) => void;
  updateQty: (itemId: string, delta: number) => void;
  updateNote: (itemId: string, note: string) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const CART_KEY = "cafe_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const addItem = (menuItem: MenuItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === menuItem.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { menuItem, qty: 1, note: "" }];
    });
  };

  const updateQty = (itemId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.menuItem.id === itemId ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const updateNote = (itemId: string, note: string) => {
    setItems((prev) =>
      prev.map((i) => (i.menuItem.id === itemId ? { ...i, note } : i))
    );
  };

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.menuItem.id !== itemId));
  };

  const clearCart = () => setItems([]);

  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + i.menuItem.price * i.qty, 0);
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const grandTotal = Math.round((subtotal + tax) * 100) / 100;

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        tax,
        grandTotal,
        addItem,
        updateQty,
        updateNote,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
