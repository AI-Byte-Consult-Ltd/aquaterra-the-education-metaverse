// Copies the website build (dist) into dist-app for the native app, leaving out what only the
// website needs (press images, store graphics, SEO pages), so the app stays small.
import { cpSync, rmSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SKIP = new Set([
  "play-assets", "press", "sitemap.xml", "robots.txt", "CNAME", "sw.js", "offline.html", ".well-known", "404.html",
  // store and social-media icons: only the website's <head> points at them, the app never shows them
  "icon-1024.png", "icon-512.png", "icon-192.png", "icon-maskable-192.png", "icon-maskable-512.png",
  "logo-512.png", "og-image.png", "apple-touch-icon.png", "placeholder.svg", "site.webmanifest",
]);
if (!existsSync("dist/index.html")) throw new Error("run npm run build first");
rmSync("dist-app", { recursive: true, force: true });
cpSync("dist", "dist-app", {
  recursive: true,
  filter: (src) => {
    // Windows paths use backslashes: normalise first, or nothing is filtered out.
    const rel = src.replace(/\\/g, "/").replace(/^dist\/?/, "");
    const top = rel.split("/")[0];
    if (SKIP.has(top)) return false;
    // SEO copies of pages: <route>/index.html folders made by scripts/seo-pages.mjs
    if (rel && rel.endsWith("/index.html")) return false;
    return true;
  },
});
// drop folders left empty by the filter
const prune = (dir) => {
  for (const d of readdirSync(dir, { withFileTypes: true })) if (d.isDirectory()) prune(join(dir, d.name));
  if (dir !== "dist-app" && readdirSync(dir).length === 0) rmSync(dir, { recursive: true });
};
prune("dist-app");
console.log("dist-app ready");
