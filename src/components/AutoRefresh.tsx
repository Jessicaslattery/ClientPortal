"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Keeps what you see fresh: reloads server data when the app/tab comes back into view,
// and every 60 seconds while it is open. Typed text in forms is kept.
export function AutoRefresh({ everyMs = 60_000 }: { everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    const id = window.setInterval(refresh, everyMs);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      window.clearInterval(id);
    };
  }, [router, everyMs]);
  return null;
}
