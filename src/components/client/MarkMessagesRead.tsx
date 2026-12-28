"use client";

import { useEffect } from "react";
import { markMessagesReadAction } from "@/app/(client)/messages/actions";

// Clears the menu badge as soon as the person is looking at their messages.
export function MarkMessagesRead({ hasUnread }: { hasUnread: boolean }) {
  useEffect(() => {
    if (hasUnread) void markMessagesReadAction();
  }, [hasUnread]);
  return null;
}
