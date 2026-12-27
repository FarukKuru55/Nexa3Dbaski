"use client";

import { useSyncExternalStore } from "react";

export type CartLine = { key: string; slug: string; option?: string; note?: string; qty: number };

export type StoreState = {
  cart: CartLine[];
  favs: string[];
  cartOpen: boolean;
  searchOpen: boolean;
  quickView: string | null;
};

const KEY = "nexa3d_store_v1";

const EMPTY: StoreState = {
  cart: [],
  favs: [],
  cartOpen: false,
  searchOpen: false,
  quickView: null,
};

let state: StoreState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    const cart: CartLine[] = Array.isArray(p.cart)
      ? p.cart.filter(
          (l: CartLine) =>
            l && typeof l.slug === "string" && typeof l.key === "string" && l.qty > 0,
        )
      : [];
    const favs: string[] = Array.isArray(p.favs)
      ? p.favs.filter((s: unknown) => typeof s === "string")
      : [];
    state = { ...state, cart, favs };
  } catch {}
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  readStorage();
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      readStorage();
      listeners.forEach((l) => l());
    }
  });
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ cart: state.cart, favs: state.favs }));
  } catch {}
}

function set(next: Partial<StoreState>, save = false) {
  load();
  state = { ...state, ...next };
  if (save) persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function getSnapshot() {
  load();
  return state;
}

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export const lineKey = (slug: string, option?: string, note?: string) =>
  [slug, option, note && `not:${note}`].filter(Boolean).join("::");

export function addToCart(slug: string, option?: string, qty = 1, note?: string) {
  const s = getSnapshot();
  const key = lineKey(slug, option, note);
  const existing = s.cart.find((l) => l.key === key);
  const cart = existing
    ? s.cart.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + qty, 20) } : l))
    : [...s.cart, { key, slug, option, note, qty }];
  set({ cart, cartOpen: true, quickView: null }, true);
}

export function setQty(key: string, qty: number) {
  const s = getSnapshot();
  const cart =
    qty <= 0
      ? s.cart.filter((l) => l.key !== key)
      : s.cart.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, 20) } : l));
  set({ cart }, true);
}

export const clearCart = () => set({ cart: [] }, true);

export function toggleFav(slug: string) {
  const s = getSnapshot();
  const favs = s.favs.includes(slug) ? s.favs.filter((f) => f !== slug) : [...s.favs, slug];
  set({ favs }, true);
}

export const openCart = () => set({ cartOpen: true, searchOpen: false });
export const closeCart = () => set({ cartOpen: false });
export const openSearch = () => set({ searchOpen: true, cartOpen: false });
export const closeSearch = () => set({ searchOpen: false });
export const openQuickView = (slug: string) => set({ quickView: slug });
export const closeQuickView = () => set({ quickView: null });
