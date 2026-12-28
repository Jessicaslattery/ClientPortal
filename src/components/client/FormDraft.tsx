"use client";

import { useEffect, useRef } from "react";

// Saves what the person is typing in the surrounding form to this browser as they go,
// and puts it back after a refresh, a new deploy, a closed tab, or a failed submit
// (React clears a form after submitting it, even when the server sent back an error).
// Drafts are keyed by name and week, so an old draft never shows up on a new week's form.
export function FormDraft({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday of this week
    const key = `draft:${name}:${d.toISOString().slice(0, 10)}`;

    const fields = () =>
      Array.from(form.elements).filter(
        (el): el is HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement =>
          (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) &&
          !!el.name &&
          !(el instanceof HTMLInputElement && ["hidden", "password", "file", "submit", "button"].includes(el.type))
      );

    const save = () => {
      const data: Record<string, string> = {};
      for (const el of fields()) {
        if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
          if (el.checked) data[`${el.name}::${el.value}`] = "1";
        } else if (el.value !== "") data[el.name] = el.value;
      }
      try {
        if (Object.keys(data).length) localStorage.setItem(key, JSON.stringify(data));
      } catch {}
    };

    const restore = () => {
      let data: Record<string, string> | null = null;
      try {
        data = JSON.parse(localStorage.getItem(key) ?? "null");
      } catch {}
      if (!data) return;
      for (const el of fields()) {
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
          const want = data[`${el.name}::${el.value}`] === "1";
          if (el.checked !== want) el.click();
          continue;
        }
        const v = data[el.name];
        if (v === undefined || el.value === v) continue;
        // set the value the way React expects, then tell it
        Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    };

    restore();
    form.addEventListener("input", save);
    form.addEventListener("change", save);
    const onReset = () => setTimeout(restore, 50);
    form.addEventListener("reset", onReset);
    return () => {
      form.removeEventListener("input", save);
      form.removeEventListener("change", save);
      form.removeEventListener("reset", onReset);
    };
  }, [name]);

  return <span ref={ref} hidden />;
}
