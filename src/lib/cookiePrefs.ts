export type CookiePrefs = { essential: true; analytics: boolean; marketing: boolean; savedAt: string };

/** Saved cookie choices, or null when nothing usable is stored (then the banner asks again). */
export function parseCookiePrefs(raw: string | null): CookiePrefs | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    return typeof p?.analytics === "boolean" && typeof p?.marketing === "boolean" ? { ...p, essential: true } : null;
  } catch {
    return null;
  }
}
