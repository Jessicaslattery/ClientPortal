"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Inside the iPhone app only: asks permission for notifications, sends the phone's token to the
// server, and opens the right page when a notification is tapped. Does nothing on the website.
export function PushRegistrar() {
  const router = useRouter();
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { Capacitor } = await import("@capacitor/core");
        if (!Capacitor.isNativePlatform()) return;
        const { PushNotifications } = await import("@capacitor/push-notifications");
        await PushNotifications.addListener("registration", async (t) => {
          if (cancelled) return;
          await fetch("/api/push/register", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ token: t.value }),
          }).catch(() => {});
        });
        await PushNotifications.addListener("pushNotificationActionPerformed", (a) => {
          const path = (a.notification.data as { path?: string } | undefined)?.path;
          if (path) router.push(path);
        });
        let perm = await PushNotifications.checkPermissions();
        if (perm.receive === "prompt") perm = await PushNotifications.requestPermissions();
        if (perm.receive === "granted") await PushNotifications.register();
      } catch {
        /* not in the app, or notifications unavailable */
      }
    })();
    return () => { cancelled = true; };
  }, [router]);
  return null;
}
