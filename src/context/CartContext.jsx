/* eslint-disable react-refresh/only-export-components -- context + hook pair */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProductById } from "../constants/products.js";

const STORAGE_KEY = "apex-gym-store-cart";

function loadLinesFromStorage() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => x && typeof x.productId === "number" && typeof x.qty === "number" && x.qty > 0);
  } catch {
    return [];
  }
}

function saveLinesToStorage(lines) {
  try {
    const s = JSON.stringify(lines);
    sessionStorage.setItem(STORAGE_KEY, s);
    localStorage.setItem(STORAGE_KEY, s);
  } catch {
    /* ignore quota / private mode */
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadLinesFromStorage);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    saveLinesToStorage(lines);
  }, [lines]);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const toggleCart = useCallback(() => setCartOpen((o) => !o), []);

  const addToCart = useCallback((product) => {
    setLines((prev) => {
      const i = prev.findIndex((l) => l.productId === product.id);
      if (i === -1) return [...prev, { productId: product.id, qty: 1 }];
      const next = [...prev];
      next[i] = { ...next[i], qty: next[i].qty + 1 };
      return next;
    });
  }, []);

  const setLineQty = useCallback((productId, qty) => {
    const q = Math.max(0, Math.floor(Number(qty)));
    setLines((prev) => {
      if (q <= 0) return prev.filter((l) => l.productId !== productId);
      const i = prev.findIndex((l) => l.productId === productId);
      if (i === -1) return [...prev, { productId, qty: q }];
      const next = [...prev];
      next[i] = { ...next[i], qty: q };
      return next;
    });
  }, []);

  const removeLine = useCallback((productId) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const resolved = useMemo(() => {
    let grandTotal = 0;
    let totalCount = 0;
    const detail = [];
    for (const line of lines) {
      const p = getProductById(line.productId);
      if (!p) continue;
      const lineTotal = p.price * line.qty;
      grandTotal += lineTotal;
      totalCount += line.qty;
      detail.push({
        productId: p.id,
        name: p.name,
        unitPrice: p.price,
        qty: line.qty,
        lineTotal,
        img: p.img,
      });
    }
    return { lineItems: detail, grandTotal, totalCount, isEmpty: detail.length === 0 };
  }, [lines]);

  const value = useMemo(
    () => ({
      lines,
      lineItems: resolved.lineItems,
      grandTotal: resolved.grandTotal,
      totalCount: resolved.totalCount,
      isEmpty: resolved.isEmpty,
      cartOpen,
      openCart,
      closeCart,
      toggleCart,
      addToCart,
      setLineQty,
      removeLine,
      clearCart,
    }),
    [
      lines,
      resolved.lineItems,
      resolved.grandTotal,
      resolved.totalCount,
      resolved.isEmpty,
      cartOpen,
      openCart,
      closeCart,
      toggleCart,
      addToCart,
      setLineQty,
      removeLine,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
