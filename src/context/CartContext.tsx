import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CartLine, recalculateCartLinePrice } from '../utils/whatsapp.ts';

const STORAGE_KEY = 'takeabuey_bilbao_cart_v1';

interface AddPayload {
  productId: string;
  name: string;
  qty?: number;
  glutenFree?: boolean;
  note?: string;
}

interface CartContextValue {
  items: CartLine[];
  totalCount: number;
  totalPrice: number;
  isCartOpen: boolean;
  lastAddedStamp: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (payload: AddPayload) => void;
  updateQty: (uid: string, delta: number) => void;
  removeItem: (uid: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => x && x.uid && x.qty > 0) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [lastAddedStamp, setLastAddedStamp] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items]);

  const addItem = useCallback((payload: AddPayload) => {
    const qty = payload.qty ?? 1;
    const glutenFree = Boolean(payload.glutenFree);
    const note = (payload.note || '').trim();

    setItems((prev) => {
      const idx = prev.findIndex(
        (l) => l.productId === payload.productId && l.glutenFree === glutenFree && l.note === note
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      const uid = `${payload.productId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      return [
        ...prev,
        {
          uid,
          productId: payload.productId,
          name: payload.name,
          qty,
          glutenFree,
          note,
        },
      ];
    });
    setLastAddedStamp(Date.now());
  }, []);

  const updateQty = useCallback((uid: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((line) => (line.uid === uid ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  }, []);

  const removeItem = useCallback((uid: string) => {
    setItems((prev) => prev.filter((line) => line.uid !== uid));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const totalCount = useMemo(() => items.reduce((sum, item) => sum + item.qty, 0), [items]);
  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + recalculateCartLinePrice(item.productId) * item.qty, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      totalPrice,
      isCartOpen,
      lastAddedStamp,
      openCart,
      closeCart,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    }),
    [items, totalCount, totalPrice, isCartOpen, lastAddedStamp, openCart, closeCart, addItem, updateQty, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
