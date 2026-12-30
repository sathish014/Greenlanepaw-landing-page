import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { parseCookiePrefs } from "@/lib/cookiePrefs";
import { pickLocale } from "@/lib/i18n/locales";
import { isEmail, mailtoUrl } from "@/lib/mailto";
import { proxy } from "@/proxy";

test("language choice: saved, then browser, then English", () => {
  assert.equal(pickLocale("pl", "fr"), "pl");
  assert.equal(pickLocale("xx", "fr-BE,fr;q=0.9,en;q=0.8"), "fr");
  assert.equal(pickLocale(undefined, "de,nl;q=0.7,en;q=0.3"), "nl");
  assert.equal(pickLocale(undefined, "en;q=0.2, es ; q=0.9"), "es");
  assert.equal(pickLocale(undefined, "fr;q=0,en"), "en");
  assert.equal(pickLocale(undefined, "ta-IN"), "en");
  assert.equal(pickLocale(undefined, "plt"), "en"); // Malagasy, not Polish
  for (const junk of [null, "", ",,;;q=", "*;q=abc"]) assert.equal(pickLocale(undefined, junk), "en");
  for (const evil of ["../admin", "//evil.example", "__proto__"]) assert.equal(pickLocale(evil, null), "en");
});

test("proxy: / redirects inside the site and is never cached", () => {
  const go = (headers: Record<string, string>) => proxy(new NextRequest("https://site.test/?utm=1", { headers }));
  const res = go({ cookie: "zuno_lang=es" });
  assert.equal(res.status, 307);
  assert.equal(res.headers.get("location"), "https://site.test/es?utm=1");
  assert.match(res.headers.get("cache-control") ?? "", /no-store/);
  assert.equal(go({ cookie: "zuno_lang=//evil.example" }).headers.get("location"), "https://site.test/en?utm=1");
});

test("email check", () => {
  for (const ok of ["a@b.co", "first.last+tag@mail.example.com"]) assert.ok(isEmail(ok), ok);
  for (const no of ["", "a@b", "a b@c.de", "a@@b.co", "@b.co", "a@b.co\nbcc:x@y.zz"]) assert.ok(!isEmail(no), no);
});

test("email link: typed text cannot add recipients or headers, and survives the round trip", () => {
  const url = new URL(mailtoUrl("hello@site.test", "Hi\r\nBcc: x@y.zz &cc=x@y.zz", "Żółw & kot?\nline 2 #1", [["Name", " Zoë "], ["Phone", " "]]));
  assert.equal(url.pathname, "hello@site.test");
  assert.deepEqual([...url.searchParams.keys()], ["subject", "body"]);
  assert.equal(url.searchParams.get("subject"), "Hi Bcc: x@y.zz &cc=x@y.zz");
  assert.equal(url.searchParams.get("body"), "Żółw & kot?\nline 2 #1\r\n\r\nName: Zoë");
});

test("cookie choices: damaged storage asks again instead of breaking", () => {
  const saved = { essential: true, analytics: false, marketing: true, savedAt: "2026-01-01" };
  assert.deepEqual(parseCookiePrefs(JSON.stringify(saved)), saved);
  for (const bad of [null, "", "{", "null", "1", "[]", '{"analytics":"yes"}']) assert.equal(parseCookiePrefs(bad), null, String(bad));
});
