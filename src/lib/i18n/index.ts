import en from "./en";
import type { Locale } from "./locales";

export type Dict = typeof en;
export * from "./locales";

const dictionaries: Record<Locale, () => Promise<Dict>> = {
  en: async () => en,
  fr: () => import("./fr").then((m) => m.default),
  nl: () => import("./nl").then((m) => m.default),
  pl: () => import("./pl").then((m) => m.default),
  es: () => import("./es").then((m) => m.default),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
