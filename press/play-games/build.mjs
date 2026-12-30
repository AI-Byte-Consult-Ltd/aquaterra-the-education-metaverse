/*
 * Makes the import file for Play Console > Play Games Services > Achievements > Import achievements:
 *   node press/play-games/build.mjs <out dir>     ->  <out dir>/achievements.zip (names, 16 languages, icons)
 * List: src/game/playgames/achievements.ts. Texts: names.txt. Icons: drawn here, 512x512, transparent around the medal.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { build } from "esbuild";

const out = resolve(process.argv[2] || "/tmp/play-games");
const root = new URL("../..", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const js = (await build({ entryPoints: [join(root, "src/game/playgames/achievements.ts")], bundle: true, format: "esm", write: false })).outputFiles[0].text;
const { ACHIEVEMENTS } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));

const texts = {};
let cur;
for (const line of readFileSync(join(root, "press/play-games/names.txt"), "utf8").split("\n")) {
  if (!line || line.startsWith("#")) continue;
  const h = line.match(/^\[(.+)\]$/);
  if (h) { cur = texts[h[1]] = []; continue; }
  const [name, text] = line.split("|");
  if (!name || !text || line.includes(",") || name.length > 100) throw new Error(line);
  cur.push([name, text]);
}
const locales = Object.keys(texts);
for (const l of locales) {
  if (texts[l].length !== ACHIEVEMENTS.length) throw new Error(`${l}: ${texts[l].length} of ${ACHIEVEMENTS.length}`);
  if (new Set(texts[l].map((x) => x[0])).size !== texts[l].length) throw new Error(`${l}: names repeat`);
}
const total = ACHIEVEMENTS.reduce((s, a) => s + a.points, 0);
if (total > 1000) throw new Error(`points ${total}`);

// key: icon of lucide, two colours
const LOOK = {
  first_light: ["sunrise", "#fbbf24", "#c2410c"], first_seed: ["sprout", "#86efac", "#15803d"], first_harvest: ["wheat", "#fde047", "#a16207"],
  first_journey: ["plane", "#7dd3fc", "#0369a1"], first_quest: ["scroll", "#c4b5fd", "#6d28d9"], first_find: ["trees", "#6ee7b7", "#047857"],
  first_game: ["gamepad-2", "#f9a8d4", "#be185d"], landowner: ["land-plot", "#bef264", "#4d7c0f"], own_roof: ["house", "#fdba74", "#c2410c"],
  skyline: ["building-2", "#93c5fd", "#1d4ed8"], land_5: ["map", "#d9f99d", "#3f6212"], level_3: ["chevrons-up", "#f0abfc", "#a21caf"],
  harvest_25: ["tractor", "#fcd34d", "#b45309"], harvest_200: ["wheat-off", "#facc15", "#854d0e"], trips_25: ["train-front", "#a5b4fc", "#4338ca"],
  places_10: ["compass", "#67e8f9", "#0e7490"], first_catch: ["fish", "#5eead4", "#0f766e"], sea_25: ["anchor", "#60a5fa", "#1e3a8a"],
  forage_50: ["leaf", "#4ade80", "#166534"], wins_10: ["trophy", "#fde68a", "#b45309"], streak_7: ["calendar-check", "#fca5a5", "#b91c1c"],
  streak_30: ["flame", "#fb923c", "#9f1239"], quests_30: ["scroll-text", "#ddd6fe", "#5b21b6"], civic_voice: ["landmark", "#e2e8f0", "#475569"],
  craft_10: ["hammer", "#d6d3d1", "#57534e"], freight_5: ["truck", "#fdba74", "#7c2d12"], city_10: ["package-check", "#fed7aa", "#9a3412"],
  guild: ["handshake", "#99f6e4", "#115e59"], visits_10: ["door-open", "#fecdd3", "#9f1239"], wheels: ["car", "#fda4af", "#be123c"],
};
LOOK.harvest_200[0] = "crown";
const nodes = async (name) => {
  const src = readFileSync(join(root, `node_modules/lucide-react/dist/esm/icons/${name}.js`), "utf8");
  const m = src.match(/createLucideIcon\([^[]*(\[[\s\S]*\])\s*\)/) || src.match(/__iconNode = (\[[\s\S]*?\]);/);
  return new Function(`return ${m[1]}`)().map(([t, p]) => `<${t} ${Object.entries(p).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`).join("");
};
const hex = (r) => Array.from({ length: 6 }, (_, i) => { const w = (Math.PI / 3) * i - Math.PI / 2; return `${(256 + r * Math.cos(w)).toFixed(1)},${(256 + r * Math.sin(w)).toFixed(1)}`; }).join(" ");
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });
const tmp = mkdtempSync("/tmp/pg-");
const used = new Set();
for (const a of ACHIEVEMENTS) {
  const [icon, c1, c2] = LOOK[a.key];
  if (used.has(icon)) throw new Error("same icon " + icon);
  used.add(icon);
  const rim = a.points >= 50 ? ["#fff3b0", "#d97706"] : a.points >= 30 ? ["#ffffff", "#94a3b8"] : ["#fed7aa", "#9a5b2c"];
  await page.setContent(`<style>body{margin:0;background:transparent}</style><svg width="512" height="512" viewBox="0 0 512 512" stroke-linejoin="round">
    <defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
    <linearGradient id="r" x2="1" y2="1"><stop stop-color="${rim[0]}"/><stop offset="1" stop-color="${rim[1]}"/></linearGradient></defs>
    <polygon points="${hex(222)}" fill="url(#r)" stroke="url(#r)" stroke-width="44"/>
    <polygon points="${hex(196)}" fill="url(#g)" stroke="url(#g)" stroke-width="32"/>
    <polygon points="${hex(178)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5"/>
    <g transform="translate(136 144) scale(10)" fill="none" stroke="#0b1220" stroke-opacity=".35" stroke-width="2" stroke-linecap="round">${await nodes(icon)}</g>
    <g transform="translate(136 136) scale(10)" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-width="1.9" stroke-linecap="round">${await nodes(icon)}</g></svg>`);
  await page.screenshot({ path: join(tmp, a.key + ".png"), omitBackground: true });
}
await page.setViewportSize({ width: 1200, height: 1000 });
await page.setContent(`<body style="margin:0;background:#101827;display:grid;grid-template-columns:repeat(6,1fr);color:#fff;font:16px sans-serif;text-align:center">${ACHIEVEMENTS.map((a, i) => `<div style="padding:12px"><img width="140" src="data:image/png;base64,${readFileSync(join(tmp, a.key + ".png")).toString("base64")}"><br>${texts["en-US"][i][0]}</div>`).join("")}</body>`);
await page.screenshot({ path: join(out, "preview.png"), fullPage: true });
await browser.close();

const en = texts["en-US"];
writeFileSync(join(tmp, "AchievementsMetadata.csv"), ACHIEVEMENTS.map((a, i) => [en[i][0], en[i][1], a.steps > 1 ? "True" : "False", a.steps > 1 ? a.steps : "", "Revealed", a.points, i + 1].join(",")).join("\n") + "\n");
writeFileSync(join(tmp, "AchievementsLocalizations.csv"), locales.filter((l) => l !== "en-US").flatMap((l) => texts[l].map(([n, t], i) => [en[i][0], n, t, l].join(","))).join("\n") + "\n");
writeFileSync(join(tmp, "AchievementsIconsMappings.csv"), ACHIEVEMENTS.map((a, i) => `${en[i][0]},${a.key}.png`).join("\n") + "\n");
rmSync(join(out, "achievements.zip"), { force: true });
execFileSync("zip", ["-qj", join(out, "achievements.zip"), "-r", tmp]);
rmSync(tmp, { recursive: true });
console.log(`${ACHIEVEMENTS.length} achievements, ${total} points, ${locales.length} languages: ${join(out, "achievements.zip")}`);
