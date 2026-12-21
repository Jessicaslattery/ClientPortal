// Founder-editable wording for the client forms. Overrides map ORIGINAL text -> replacement text.
// Module-level on purpose: the provider sets it during render, on server and in the browser.
let overrides: Record<string, string> = {};

export function setLabels(next: Record<string, string>) {
  overrides = next || {};
}

export function t(text: string): string {
  const v = overrides[text];
  return v && v.trim() ? v : text;
}
