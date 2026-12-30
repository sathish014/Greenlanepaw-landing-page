import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, pickLocale } from "@/lib/i18n/locales";

// "/" opens the visitor's language.
export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();
  url.pathname = `/${pickLocale(req.cookies.get(LANG_COOKIE)?.value, req.headers.get("accept-language"))}`;
  const res = NextResponse.redirect(url);
  // The answer differs per visitor, so shared caches must not keep it.
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export const config = { matcher: ["/"] };
