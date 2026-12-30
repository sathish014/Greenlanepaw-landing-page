// Client-safe locale metadata (no dictionaries here).
export const LOCALES = [
  { code: "en", label: "English" },
  { code: "fr", label: "French" },
  { code: "nl", label: "Dutch" },
  { code: "pl", label: "Polish" },
  { code: "es", label: "Spanish" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: Locale = "en";
export const LANG_COOKIE = "zuno_lang";

export const hasLocale = (l: string): l is Locale => LOCALES.some((x) => x.code === l);

/** Language for "/": a saved choice first, then the browser's Accept-Language, then English. */
export function pickLocale(saved: string | undefined, acceptLanguage: string | null): Locale {
  if (saved && hasLocale(saved)) return saved;
  const prefs = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(/\s*;\s*q\s*=\s*/);
      return { lang: tag.split("-")[0].toLowerCase(), q: q === undefined ? 1 : Number(q) || 0 };
    })
    .filter((p) => p.q > 0)
    .sort((a, b) => b.q - a.q);
  return prefs.map((p) => p.lang).find(hasLocale) ?? DEFAULT_LOCALE;
}
