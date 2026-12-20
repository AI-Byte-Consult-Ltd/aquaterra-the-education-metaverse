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
  ["/", "AquaTerra World: a living simulation world with NICS AI", "A free browser life simulation game. Own land on a 640 × 640 world of continents, islands and ocean. Build, farm, trade in Tide and govern the city together with NICS AI, the company's own AI."],
  ["/world", "Play AquaTerra World: free browser life simulation game", "Play AquaTerra World in your browser: a free life simulation and city-building game. Own plots, build homes and towers, farm, trade in Tide and govern the city with NICS AI."],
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

// Crawlers and game directories often read the HTML without running JavaScript, and the
// app's <div id="root"> is empty until React mounts. Each page gets a short, real text
// block inside #root; createRoot().render() replaces it as soon as the app starts.
const GAME = "AquaTerra World is a free browser game: a life simulation and city-building sandbox " +
  "on a 640 × 640 world of continents, islands and ocean. Every new resident gets 1,000 Tide and a first plot. " +
  "Build houses, towers and piers, run farms, sea farms and factories, trade on the city market, sail and travel, " +
  "play mini-games, join guilds and vote in the Commonwealth. The city is co-run by NICS, the company's own AI, " +
  "which learns from how residents play. Plays on desktop and phone, no download needed.";
const NAV = [["/world/", "Play now"], ["/start/", "Start"], ["/map/", "World map"], ["/state/", "Commonwealth"],
  ["/tech/", "Technology tree"], ["/career/", "Career"], ["/arcade/", "Arcade"], ["/mind/", "NICS AI"]];
// The world is drawn on a canvas, so without these the HTML had no pictures at all for
// crawlers and AI browsers. Real game screenshots (public/screens, 540 × 960 copies of
// public/play-assets/screenshots) with what each one shows.
const SHOTS = [
  ["/screens/1.webp", "A living city on the ocean: towers, roads and districts of AquaTerra World"],
  ["/screens/2.webp", "Owning a plot with a real address: plot card with district, area and price in Tide"],
  ["/screens/3.webp", "Residents' avatars, homes and the Council of First Light in the city"],
  ["/screens/4.webp", "NICS AI answering residents about laws, taxes and travel"],
  ["/screens/5.webp", "Terra Incognita: the fogged frontier that residents chart together"],
  ["/screens/6.webp", "Industry: companies, mines and workshops on residents' land"],
  ["/screens/7.webp", "Islands, sea and harbours: more than 6,500 land and water plots"],
];
const SHOTS_FOR = { "/": [0, 1, 2, 3, 4, 5, 6], "/world": [0, 1, 2, 3, 4, 5, 6], "/start": [1, 0], "/map": [6, 4],
  "/state": [3, 2], "/state/laws": [3], "/state/charter": [3], "/tech": [5, 0], "/career": [5, 1], "/quests": [3, 2],
  "/arcade": [2, 1], "/mind": [3], "/rich": [1, 2], "/rainbowland": [6, 0], "/prism-hills": [6, 0] };
const shots = (route) =>
  (SHOTS_FOR[route] ?? []).length
    ? `<div style="display:flex;flex-wrap:wrap;gap:12px;margin:20px 0">` +
      SHOTS_FOR[route].map((i) => `<figure style="margin:0;width:200px"><img src="${SHOTS[i][0]}" alt="${SHOTS[i][1]}" ` +
        `width="540" height="960" loading="lazy" style="width:200px;height:auto;border-radius:12px">` +
        `<figcaption style="font-size:13px">${SHOTS[i][1]}</figcaption></figure>`).join("") + `</div>`
    : "";
const body = (route, title, desc) =>
  `<main style="max-width:720px;margin:0 auto;padding:48px 20px;font:16px/1.55 system-ui,sans-serif;color:#cfd8ea;background:#070b16">` +
  `<h1 style="font-size:28px;color:#fff">${title}</h1><p>${desc}</p><p>${GAME}</p>${shots(route)}` +
  `<nav>${NAV.map(([h, t]) => `<a href="${h}" style="color:#7fd4ff;margin-right:14px">${t}</a>`).join("")}</nav></main>`;
const LD = JSON.stringify({
  "@context": "https://schema.org", "@type": "VideoGame", name: "AquaTerra World", url: SITE + "/",
  description: "Free browser life simulation and city-building game with NICS AI.",
  genre: ["Life simulation", "City builder", "Sandbox"], gamePlatform: ["Web browser", "Android", "iOS"],
  applicationCategory: "Game", operatingSystem: "Any", playMode: "MultiPlayer", image: SITE + "/og-image.png",
  screenshot: SHOTS.map(([src]) => SITE + src),
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  publisher: { "@type": "Organization", name: "AI Byte Consult Ltd" },
});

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
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${d}`)
    .replace('<div id="root"></div>', `<div id="root">${body(route, t, d)}</div>`)
    .replace("</head>", `<script type="application/ld+json">${LD}</script>\n  </head>`);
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
