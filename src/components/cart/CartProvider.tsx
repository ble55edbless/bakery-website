"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type { CartLine, MenuItem } from "@/types/menu";

type State = { lines: CartLine[] };
type Action =
  | { type: "add"; item: MenuItem; qty?: number }
  | { type: "remove"; id: string }
  | { type: "setQty"; id: string; qty: number }
  | { type: "clear" }
  | { type: "hydrate"; lines: CartLine[] };

const STORAGE_KEY = "bakery-cart-v1";

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "add": {
      const qty = action.qty ?? 1;
      const existing = state.lines.find((l) => l.id === action.item.id);
      if (existing) {
        return {
          lines: state.lines.map((l) =>
            l.id === action.item.id ? { ...l, qty: Math.min(99, l.qty + qty) } : l,
          ),
        };
      }
      return {
        lines: [
          ...state.lines,
          {
            id: action.item.id,
            name: action.item.name,
            price: action.item.price,
            weight: action.item.weight,
            unit: action.item.unit,
            photo: action.item.photo,
            qty,
          },
        ],
      };
    }
    case "remove":
      return { lines: state.lines.filter((l) => l.id !== action.id) };
    case "setQty":
      if (action.qty <= 0) return { lines: state.lines.filter((l) => l.id !== action.id) };
      return {
        lines: state.lines.map((l) =>
          l.id === action.id ? { ...l, qty: Math.min(99, Math.max(1, action.qty)) } : l,
        ),
      };
    case "clear":
      return { lines: [] };
    case "hydrate":
      return { lines: action.lines };
    default:
      return state;
  }
};

type CartContextValue = {
  lines: CartLine[];
  totalQty: number;
  totalRub: number;
  add: (item: MenuItem, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { lines: [] });
  const [isOpen, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { lines?: unknown };
        const lines = Array.isArray(parsed.lines)
          ? parsed.lines.filter((l): l is CartLine =>
              !!l &&
              typeof (l as CartLine).id === "string" &&
              typeof (l as CartLine).qty === "number",
            )
          : [];
        dispatch({ type: "hydrate", lines });
      }
    } catch (e) {
      console.warn("cart hydrate failed", e);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines: state.lines }));
    } catch (e) {
      console.warn("cart persist failed", e);
    }
  }, [state.lines, hydrated]);

  const add = useCallback((item: MenuItem, qty = 1) => {
    dispatch({ type: "add", item, qty });
    setOpen(true);
  }, []);
  const remove = useCallback((id: string) => dispatch({ type: "remove", id }), []);
  const setQty = useCallback((id: string, qty: number) => dispatch({ type: "setQty", id, qty }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);

  const totalQty = useMemo(() => state.lines.reduce((s, l) => s + l.qty, 0), [state.lines]);
  const totalRub = useMemo(
    () => state.lines.reduce((s, l) => s + l.qty * l.price, 0),
    [state.lines],
  );

  const value: CartContextValue = {
    lines: state.lines,
    totalQty,
    totalRub,
    add,
    remove,
    setQty,
    clear,
    isOpen,
    openCart,
    closeCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
};
