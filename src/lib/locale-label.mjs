// Family language label helper — pure data in, pure label out.
// The catalog is passed as an argument so this file has no imports and can be
// vendored byte-identically into React, Astro and Electron packages.
//
//   findLocaleOption(catalog, code) -> exact variant, else base language, else null
//   localeLabel(catalog, code) -> { label, description, ariaLabel, ... } | null
//
// Label contract (plan 78, UX-1/UX-2):
//   label        "[badge|flag] nativeName"  — primary line
//   description  English name, faint secondary line, "" when equal to native
//   ariaLabel    "English — nativeName"; just the native name when the two
//                are equal (e.g. English)
// A badge (简/繁) takes precedence over a flag. Symbol is decorative; callers
// must hide it from assistive technology (the aria label is complete).
// Rendered by the existing Combobox (label + description), not a new component.

function exact(entry) {
  return entry !== undefined;
}

function baseOf(code) {
  return String(code).trim().split('-')[0].toLowerCase();
}

export function findLocaleOption(catalog, code) {
  if (!catalog || !code) return null;
  const wanted = String(code).trim();
  const variants = catalog.variants ?? [];
  const exactVariant = variants.find((entry) => entry.code === wanted);
  if (exact(exactVariant)) return exactVariant;
  const base = baseOf(wanted);
  const languages = catalog.languages ?? [];
  return languages.find((entry) => entry.code === base) ?? null;
}

export function localeLabel(catalog, code) {
  const entry = findLocaleOption(catalog, code);
  if (!entry) return null;
  const symbol = entry.badge ?? entry.flag ?? '';
  const prefix = symbol ? `${symbol} ` : '';
  const english = entry.name ?? entry.code;
  const native = entry.nativeName ?? entry.code;
  const label = `${prefix}${native}`;
  const description = english === native ? '' : english;
  const ariaLabel = english === native ? native : `${english} — ${native}`;
  return {
    code: entry.code,
    base: entry.base ?? baseOf(entry.code),
    nativeName: native,
    name: english,
    ...(entry.flag ? { flag: entry.flag } : {}),
    ...(entry.badge ? { badge: entry.badge } : {}),
    label,
    description,
    ariaLabel,
  };
}
