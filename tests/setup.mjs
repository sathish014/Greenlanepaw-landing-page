// Lets Node's own test runner load the site's TypeScript: "@/..." paths and imports without a file extension.
// Needs Node 22.18 or newer. Run with: npm test
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "next/server") return next("next/server.js", context);
    const base = specifier.startsWith("@/") ? new URL(specifier.slice(2), src)
      : specifier.startsWith(".") && context.parentURL ? new URL(specifier, context.parentURL)
      : null;
    if (base) {
      for (const end of [".ts", "/index.ts"]) {
        if (existsSync(fileURLToPath(base.href + end))) return next(base.href + end, context);
      }
    }
    return next(specifier, context);
  },
});
