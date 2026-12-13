// Runs after `vite build`. GitHub Pages has no SPA fallback: a deep link such as /map
// is served from 404.html with HTTP 404, so Google never indexes it. For every public
// page we write dist/<route>/index.html (HTTP 200) with its own title, description and
// canonical, plus dist/sitemap.xml. Pages behind sign-in are left out on purpose.
import fs from "node:fs";
import path from "node:path";

const SITE = "https://aquaterra.aibyteconsult.com";
const dist = path.resolve("dist");
const base = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const pages = [
  ["/", "AquaTerra World: a living simulation world with NICS AI", "Own land on a 640 × 640 world of continents, islands and ocean. Build, farm, trade in Tide and govern the city together with NICS AI, the company's own AI."],
  ["/start", "Start playing AquaTerra World", "Fly over AquaTerra World at dusk and step in: get 1,000 Tide, pick your first plot and start building."],
  ["/map", "World map of AquaTerra: districts, islands and ocean", "Explore the AquaTerra World map: more than 30 districts, islands, ocean plots and the fogged lands of Terra Incognita."],
  ["/state", "AquaTerra Commonwealth: council, assembly and laws", "How AquaTerra is governed: the Council, the Assembly, elections by resident count and laws residents propose and vote on."],
  ["/state/laws", "Laws of AquaTerra", "Every law in force in AquaTerra World, who proposed it and how residents voted."],
  ["/state/charter", "Citizens' Charter of AquaTerra", "The Citizens' Charter: land tax, salaries, income tax and the rights of AquaTerra residents."],
  ["/tech", "Technology tree of AquaTerra", "From the Stone Age to NICS: how each land of AquaTerra World advances through the ages."],
  ["/career", "Career in AquaTerra: ranks and ventures", "Grow from a newcomer to a tycoon: 25 ranks, inventions and business upgrades in AquaTerra World."],
  ["/quests", "Daily quests from NICS AI", "Daily quests that NICS AI gives AquaTerra residents, with Tide rewards."],
  ["/arcade", "AquaTerra Arcade: mini-games on resident plots", "Mini-games residents run on their own plots: races, mazes, quizzes and more."],
  ["/mind", "NICS AI mind: the AI that co-runs AquaTerra", "NICS is the company's own AI trained from scratch. See the release that lives in AquaTerra and learns from the world."],
  ["/rich", "Richest residents of AquaTerra", "The honest rich list of AquaTerra World residents by Tide and land."],
  ["/rainbowland", "Rainbowland continent", "Rainbowland, the continent of the original LAND NFTs, rebuilt inside AquaTerra World."],
  ["/prism-hills", "Prism Hills", "Prism Hills, the AquaTerra home of the Polygon LAND holders."],
  ["/terms", "Terms of use: AquaTerra World", "Terms of use of AquaTerra World by AI Byte Consult Ltd."],
  ["/privacy", "Privacy policy: AquaTerra World", "How AquaTerra World handles your data."],
  ["/delete-account", "Delete your AquaTerra account", "How to delete your AquaTerra World account and data."],
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const today = new Date().toISOString().slice(0, 10);

for (const [route, title, desc] of pages) {
  const url = SITE + (route === "/" ? "/" : route + "/");
  const t = esc(title), d = esc(desc);
  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${d}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${t}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${d}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${t}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${d}`);
  const dir = route === "/" ? dist : path.join(dist, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
}

// 404.html keeps the SPA working for every other route, but tells crawlers not to index it.
fs.writeFileSync(
  path.join(dist, "404.html"),
  base.replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex" />'),
);

const urls = pages.map(([r], i) =>
  `  <url><loc>${SITE}${r === "/" ? "/" : r + "/"}</loc><lastmod>${today}</lastmod><priority>${i === 0 ? "1.0" : "0.7"}</priority></url>`);
fs.writeFileSync(path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
console.log(`seo-pages: ${pages.length} pages + sitemap.xml`);
