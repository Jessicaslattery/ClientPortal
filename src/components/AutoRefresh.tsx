"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// Keeps what you see fresh without hammering the database: reloads server data when the app/tab comes back
// into view (at most once every 45 seconds) and every few minutes while it is open. Typed text in forms is kept.
export function AutoRefresh({ everyMs = 180_000 }: { everyMs?: number }) {
  const router = useRouter();
  const last = useRef(Date.now());
  useEffect(() => {
    const refresh = (force: boolean) => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - last.current < (force ? 45_000 : everyMs - 5_000)) return;
      const el = document.activeElement;
      if (el && (el.tagName === "TEXTAREA" || el.tagName === "INPUT" || el.tagName === "SELECT")) return;
      last.current = now;
      router.refresh();
    };
    const onFocus = () => refresh(true);
    document.addEventListener("visibilitychange", onFocus);
    window.addEventListener("focus", onFocus);
    const id = window.setInterval(() => refresh(false), everyMs);
    return () => {
      document.removeEventListener("visibilitychange", onFocus);
      window.removeEventListener("focus", onFocus);
      window.clearInterval(id);
    };
  }, [router, everyMs]);
  return null;
}
