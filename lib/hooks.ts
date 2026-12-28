"use client";

import { useEffect, useSyncExternalStore } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Panel açıkken Escape ile kapatır, sayfa kaydırmasını kilitler ve klavye odağını panelin içinde tutar.
 * Kapanınca odak, paneli açan düğmeye döner.
 */
export function useDialog(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    const panel = () => document.querySelector<HTMLElement>('[role="dialog"][aria-modal="true"]');
    const stops = () =>
      [...(panel()?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((el) => el.offsetParent !== null);
    if (!panel()?.contains(document.activeElement)) stops()[0]?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      const list = stops();
      if (!list.length) return;
      const at = list.indexOf(document.activeElement as HTMLElement);
      const edge = e.shiftKey ? 0 : list.length - 1;
      if (at !== -1 && at !== edge) return;
      e.preventDefault();
      list[e.shiftKey ? list.length - 1 : 0].focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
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
