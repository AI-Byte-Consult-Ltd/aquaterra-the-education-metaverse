/**
 * Makes the pictures and the data of Expo Hills from land.ts: public/expo-hills/<turn>-<day|night>.webp,
 * src/game/founders/hillsPlan.json and hillsLand.json. Needs Playwright with Chromium (npm i -g playwright).
 *   node tools/expo-hills/bake.mjs
 */
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("../..", import.meta.url));
const { chromium } = createRequire(join(execSync("npm root -g").toString().trim(), "x.js"))("playwright");
const { outputFiles } = await build({ entryPoints: [join(root, "tools/expo-hills/land.ts")], bundle: true, format: "iife", globalName: "Hills", write: false });
const browser = await chromium.launch();
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e));
await page.addScriptTag({ content: outputFiles[0].text });
mkdirSync(join(root, "public/expo-hills"), { recursive: true });
const views = [];
for (let r = 0; r < 4; r++) {
  const { day, night, ...v } = await page.evaluate((n) => {
    const { day, night, ...rest } = window.Hills.view(n);
    return { ...rest, day: day.toDataURL("image/webp", 0.86), night: night.toDataURL("image/webp", 0.86) };
  }, r);
  for (const [name, url] of [["day", day], ["night", night]]) writeFileSync(join(root, `public/expo-hills/${r}-${name}.webp`), Buffer.from(url.split(",")[1], "base64"));
  views.push(v);
}
const { plan, land } = await page.evaluate(() => window.Hills.facts());
writeFileSync(join(root, "src/game/founders/hillsPlan.json"), JSON.stringify(plan) + "\n");
writeFileSync(join(root, "src/game/founders/hillsLand.json"), JSON.stringify({ ...land, views }) + "\n");
await browser.close();
