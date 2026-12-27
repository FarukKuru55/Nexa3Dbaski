"use client";

import { useEffect, useSyncExternalStore } from "react";

/** Panel açıkken Escape ile kapatır ve sayfa kaydırmasını kilitler. */
export function useDialog(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
}

/** Medya sorgusunu canlı izler. Sunucuda ve ilk çizimde `false` döner. */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Azaltılmış hareket tercihi. framer-motion sürümünden farkı: sunucu çıktısıyla uyuşmazlık yaratmaz. */
export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

/** Ana sayfa sahnelerinin iki sütunlu düzene geçtiği genişlik (Tailwind `md`). */
export const WIDE_QUERY = "(min-width: 768px)";
