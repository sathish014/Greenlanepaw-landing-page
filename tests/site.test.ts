import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import nextConfig from "../next.config";

const root = new URL("../", import.meta.url);
const files = (readdirSync(new URL("src", root), { recursive: true }) as string[]).filter((f) => /\.(tsx?|css)$/.test(f));
const code = files.map((f) => readFileSync(new URL(`src/${f.replaceAll("\\", "/")}`, root), "utf8")).join("\n");

test("every image used in the code exists", () => {
  const used = new Set(code.match(/\/assets\/[\w./-]+\.(?:png|jpe?g|svg|webp)/g));
  assert.ok(used.size > 15);
  assert.deepEqual([...used].filter((p) => !existsSync(new URL(`public${p}`, root))), []);
});

test("every #link in the code points to a section", () => {
  const ids = new Set([...code.matchAll(/\bid="([\w-]+)"/g)].map((m) => m[1]));
  const links = new Set([...code.matchAll(/(?:href=|\[|, )"#([a-z]+)"/g)].map((m) => m[1]));
  assert.ok(links.size >= 6);
  assert.deepEqual([...links].filter((l) => !ids.has(l)), []);
});

test("security headers are sent on every page", async () => {
  const [rule] = await nextConfig.headers!();
  assert.equal(rule.source, "/(.*)");
  const h = Object.fromEntries(rule.headers.map((x) => [x.key, x.value]));
  const csp = h["Content-Security-Policy"];
  for (const part of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "frame-ancestors 'self'"]) assert.ok(csp.includes(part), part);
  assert.ok(!csp.includes("unsafe-eval"), "unsafe-eval is for development only");
  assert.equal(h["X-Content-Type-Options"], "nosniff");
  assert.ok(h["Strict-Transport-Security"] && h["Referrer-Policy"] && h["Permissions-Policy"] && h["X-Frame-Options"]);
  assert.equal(nextConfig.poweredByHeader, false);
});

test("no raw HTML injection, eval or secrets in the code", () => {
  assert.doesNotMatch(code, /dangerouslySetInnerHTML|\beval\(|new Function\(|innerHTML\s*=/);
  assert.doesNotMatch(code, /(?:sk|pk)_live_|AKIA[0-9A-Z]{16}|-----BEGIN/);
});
