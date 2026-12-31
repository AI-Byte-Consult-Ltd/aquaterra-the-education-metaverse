// Runs after `vite build`. GitHub Pages has no SPA fallback: a deep link such as /map
// is served from 404.html with HTTP 404, so Google never indexes it. For every public
// page we write dist/<route>/index.html (HTTP 200) with its own title, description and
// canonical, plus dist/sitemap.xml. Pages behind sign-in get a file too, marked noindex and left out of the sitemap.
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
  ["/state/codex", "Codex of AquaTerra", "The constitution of AquaTerra World, how to win office, how a law is made, the budget and how districts grow."],
  ["/state/codex/constitution", "Constitution of AquaTerra", "Twelve articles: citizens, the Assembly, the Council, laws, guilds, the Tide and the Founder."],
  ["/titles", "Titles and coats of arms of AquaTerra", "Seven titles in nine traditions of the world, from knight to duke. Put together your own coat of arms. A title is an honour and gives no votes."],
  ["/state/charter", "Citizens' Charter of AquaTerra", "The Citizens' Charter: land tax, salaries, income tax and the rights of AquaTerra residents."],
  ["/tech", "Technology tree of AquaTerra", "From the Stone Age to NICS: how each land of AquaTerra World advances through the ages."],
  ["/career", "Career in AquaTerra: ranks and ventures", "Grow from a newcomer to a tycoon: 25 ranks, inventions and business upgrades in AquaTerra World."],
  ["/farm", "Farms of AquaTerra: rice paddies, orchards and sea farms", "Grow rice, vegetables, fruit, flowers, tea and coffee on your own land in AquaTerra World, or fish and shellfish at sea. Harvest and sell on the city market."],
  ["/quests", "Daily quests from NICS AI", "Daily quests that NICS AI gives AquaTerra residents, with Tide rewards."],
  ["/arcade", "AquaTerra Arcade: mini-games on resident plots", "Mini-games residents run on their own plots: races, mazes, quizzes and more."],
  ["/mind", "NICS AI mind: the AI that co-runs AquaTerra", "NICS is the company's own AI trained from scratch. See the release that lives in AquaTerra and learns from the world."],
  ["/rich", "Richest residents of AquaTerra", "The honest rich list of AquaTerra World residents by Tide and land."],
  ["/rainbowland", "Rainbowland continent", "Rainbowland, the continent of the original LAND NFTs, rebuilt inside AquaTerra World."],
  ["/prism-hills", "Prism Hills", "Prism Hills, the AquaTerra home of the Polygon LAND holders."],
  ["/costs", "What AquaTerra World costs to run each month", "Servers, AI tools and hosting of AquaTerra World in euros, month by month. Every line can be supported by card, once or every month."],
  ["/founders", "Founder sets of AquaTerra World: your name in stone", "Ten one-of-a-kind monuments in Expo Park, from the Great Pyramid to the Desert Star Spire, and sixteen more on the green island Expo Hills, each with the name of one supporter, and the founder sets of First Light plaza. Beauty only, no votes and no income."],
  ["/bank", "Bank of First Light: deposits and loans in AquaTerra", "The bank of the AquaTerra Commonwealth keeps Tide deposits, lends against land and finances building. Its rates are laws of the Council."],
  ["/roads", "Roads of AquaTerra: own a road and earn its fares", "Every road between two districts can be owned. The owner earns the fare of every car trip on it and keeps it in repair."],
  ["/orbit", "Orbit: mine the Solar System above AquaTerra", "Planets, moons and asteroids above AquaTerra World hold 10,000 mining claims. Bring a claim home and mine its resource every day."],
  ["/market", "City Market of AquaTerra", "Harvest, sea food, resources, building materials and crafted goods in one market. Residents set their own prices."],
  ["/prices", "Average prices in AquaTerra: land, harvest, resources", "Average price of land in every district of AquaTerra World, and of each harvest, resource and crafted good, updated from the deals of residents."],
  ["/industry", "Industry of AquaTerra: camps, mines and works", "Set up a company on your land: timber camps, quarries, mines and oil wells take what the ground holds, and works turn it into brick, steel and glass."],
  ["/workshop", "Workshop: discover recipes in AquaTerra", "Turn simple goods into complex ones: timber and iron into furniture, steel and copper into an engine, an engine into a car or a boat."],
  ["/sea", "Sea and Finds: fishing in AquaTerra World", "Send your boat to the fishing grounds, bring home fish, shrimp and mussels, and collect shipwreck treasures for the Museum of the Sea."],
  ["/hunt", "NICS Treasure Hunt in AquaTerra", "NICS has hidden a treasure on one plot of the city. Travel, dig, and follow the clues to the prize pool."],
  ["/season", "Seasons of AquaTerra", "Every season of AquaTerra World brings missions and rewards on the season pass."],
  ["/census", "District Rating of AquaTerra", "Which district of AquaTerra is the most alive? A weekly census of residents and jobs, with a prize for the landowners of the best districts."],
  ["/contest", "Season Cup of AquaTerra: free to enter", "Farm, fish, travel and build. Every finished season mission is XP, and the three residents with the most XP win Tide and plots of land."],
  ["/newyear", "New Year Land in AquaTerra World", "Buy new plots from the city and collect winter things for your land: every step has a reward, the same for everyone."],
  ["/shop", "Shop of AquaTerra World", "Tide packs, the one-of-a-kind wonders of Expo Park and Expo Hills, decor for your land, vehicles and boats, all on one page."],
  ["/decor", "Decor and Atelier of AquaTerra", "Make your land beautiful, design your own decor in the Atelier and earn a royalty on every copy."],
  ["/plus", "Resident+ of AquaTerra World", "A small monthly subscription for comfort and beauty: a bigger storehouse, a colour for your name and a new decoration every month. No extra income, no extra votes."],
  ["/kitchen", "Forest and Kitchen of AquaTerra", "Gather mushrooms, berries and nuts in the forest, cook them with your own harvest and take a plate to a neighbour. Idea by Bex."],
  ["/nft", "NFT Homes in AquaTerra World", "Link your NFT profile and the houses, vehicles and decor of the AquaTerra collection come into the world on your plot."],
  ["/garage", "Garage and Routes of AquaTerra", "Your own wheels, sails and wings: carry goods to other districts, sell them with a premium for distance, or enter today's race."],
  ["/freight", "City Freight of AquaTerra", "Every day the districts post freight contracts. Ship bulk cargo by train, ferry or road and earn more than the Reserve price."],
  ["/news", "News and prices of AquaTerra World", "Droughts, storms, ore finds and building booms move the prices of goods in AquaTerra World for one to three days."],
  ["/guilds", "Guilds of AquaTerra", "Build something bigger together: a guild has its own treasury, runs joint factories and pays its members dividends by their stake."],
  ["/estates", "Estates and Levels of AquaTerra", "Raise your buildings level by level and grow your district from a frontier to a metropolis."],
  ["/storm", "Storm Watch in AquaTerra", "When a storm rolls in from the ocean, the whole city prepares together: sandbags, seawalls and lighthouses."],
  ["/bonds", "Offices and Bonds of AquaTerra", "Lend Tide to a district you believe in, or open an office there and earn from the life of the district."],
  ["/naming", "Name Auction of AquaTerra", "Streets, islands and ports of AquaTerra World go under the hammer. The highest bid gives the place its honorary name."],
  ["/square", "City Square of AquaTerra", "Meet your neighbours: talk in the city chat, visit plots, sign guestbooks and like the places you love."],
  ["/orders", "City Orders of AquaTerra", "Orders of the city for goods that residents make on their land."],
  ["/projects", "City Projects of AquaTerra", "Some things no resident can build alone. Give materials, food and Tide, and watch the work of the whole city grow on the map."],
  ["/caravan", "Star Caravan of AquaTerra", "The merchant Zahir al-Najm comes through the Star Gate a few times a day, buys goods and sells rare lots."],
  ["/ideas", "Ideas for NICS: shape AquaTerra", "Tell NICS AI how AquaTerra World should grow. The Council of First Light takes the best ideas into development."],
  ["/agency", "First Light Realty: land and homes of AquaTerra", "The real estate agency of AquaTerra: residents list plots, houses, roads and apartments at their own price."],
  ["/state/council", "Council of First Light", "The Council of AquaTerra: its seats, its members and the decisions it votes on together with NICS AI."],
  ["/state/assembly", "Assembly of AquaTerra", "The Assembly of AquaTerra: deputies of the residents and the proposals they vote on."],
  ["/state/mayors", "Mayors of AquaTerra", "The mayors of the districts of AquaTerra World and their chamber."],
  ["/state/directorate", "Directorate of AquaTerra", "The Directorate carries out the laws of the AquaTerra Commonwealth."],
  ["/state/votes", "Votes on laws of AquaTerra", "What residents of AquaTerra World are deciding right now: open votes, petitions and referendums."],
  ["/state/referendums", "Referendums of AquaTerra", "Questions that every resident of AquaTerra World votes on."],
  ["/state/elections", "Elections in AquaTerra", "How residents of AquaTerra World stand for office, and the ballots open now."],
  ["/state/districts", "Districts of AquaTerra and how they are governed", "The districts of AquaTerra World, their votes and their mayors."],
  ["/state/journal", "Journal of the AquaTerra Commonwealth", "The public record of laws, votes and appointments in AquaTerra World."],
  ["/state/votes", "Votes on laws in AquaTerra World", "Every open vote on laws, taxes, budgets and districts of the AquaTerra Commonwealth."],
  ["/state/codex/power", "How to win office in AquaTerra", "Deputy, Mayor, Councillor, Director: how a resident of AquaTerra World wins office."],
  ["/state/codex/making", "How a law is made in AquaTerra", "From the idea of a resident to a rule of the game, step by step."],
  ["/state/codex/laws", "Laws in force in AquaTerra", "Votes of the citizens and decisions of the Founder that are in force now."],
  ["/state/codex/budget", "Budget of AquaTerra", "What the State Treasury of AquaTerra earns and pays."],
  ["/state/codex/growth", "How districts of AquaTerra grow", "How a district of AquaTerra World gets its Mayor and its voice."],
  ["/terms", "Terms of use: AquaTerra World", "Terms of use of AquaTerra World by AI Byte Consult Ltd."],
  ["/privacy", "Privacy policy: AquaTerra World", "How AquaTerra World handles your data."],
  ["/delete-account", "Delete your AquaTerra account", "How to delete your AquaTerra World account and data."],
];

// Pages for signed-in residents: they answer 200 too, so that links and previews work, but stay out of search.
const PRIVATE = [
  ["/login", "Sign in to AquaTerra World"], ["/profile", "Your profile in AquaTerra World"], ["/wallet", "Your wallet in AquaTerra World"],
  ["/plots", "Your plots in AquaTerra World"], ["/offers", "Your offers in AquaTerra World"], ["/heritage", "Heritage Port of AquaTerra World"], ["/museum", "Museum of AquaTerra World"],  ["/workers", "Your workers in AquaTerra World"],
  ["/state/new", "Propose a law in AquaTerra World"], ["/admin", "AquaTerra World"],
  ["/council", "Council of First Light"], ["/city", "AquaTerra World"], // old addresses, the app sends them on
].map(([r, t]) => [r, t, "AquaTerra World is a free browser life simulation game, co-run by residents and NICS AI.", true]);

// A new page of the app without its own file here would answer 404 again: stop the build and say which one.
const known = new Set([...pages, ...PRIVATE].map(([r]) => r));
const missing = [...fs.readFileSync("src/App.tsx", "utf8").matchAll(/<Route path="(\/[^":*]*)"/g)].map((m) => m[1]).filter((r) => !known.has(r));
if (missing.length) throw new Error(`seo-pages: add a title for ${missing.join(", ")}`);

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
  "/state": [3, 2], "/state/laws": [3], "/state/charter": [3], "/state/codex": [3], "/state/codex/constitution": [3], "/tech": [5, 0], "/farm": [1, 5], "/career": [5, 1], "/quests": [3, 2],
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

// The landing page in the players' own languages (most visitors read Vietnamese, but every page was English).
// Each is linked to the others with hreflang; the app itself opens in the language of the address.
// [lang, og locale, title, description, text, play button]
const LANGS = [
  ["vi", "vi_VN", "AquaTerra World: game nông trại trồng lúa và xây thành phố miễn phí", "Trồng lúa trên ruộng nước, xây nhà, đánh cá và buôn bán trong thế giới 640 × 640. Chơi miễn phí trên trình duyệt hoặc Android, có tiếng Việt.",
    "Sở hữu mảnh đất có địa chỉ riêng, trồng lúa, rau, hoa và cây ăn quả, nuôi tôm cá trên biển, rồi bán nông sản ở Chợ Thành phố. Mỗi cư dân mới nhận 1.000 Tide để mua mảnh đất đầu tiên. Thành phố do cư dân cùng NICS AI điều hành.", "Chơi ngay"],
  ["id", "id_ID", "AquaTerra World: game bertani padi dan membangun kota gratis", "Tanam padi di sawah, bangun rumah, melaut, dan berdagang di dunia 640 × 640. Gratis di browser atau Android, berbahasa Indonesia.",
    "Miliki petak dengan alamat sendiri, tanam padi, sayur, bunga, dan buah, pelihara udang dan ikan di laut, lalu jual hasil panen di Pasar Kota. Setiap warga baru mendapat 1.000 Tide untuk petak pertama. Kota ini dikelola warga bersama NICS AI.", "Main sekarang"],
  ["zh", "zh_TW", "AquaTerra World：種稻、蓋房、經營城市的免費模擬遊戲", "在水田種稻、蓋房子、出海捕魚、在市場交易，世界地圖 640 × 640。瀏覽器或 Android 免費遊玩，支援繁體中文。",
    "擁有一塊有專屬地址的土地，種植稻米、蔬菜、花卉和水果，在海上養蝦養魚，再到城市市場出售收成。每位新居民都會得到 1,000 Tide 購買第一塊地。城市由居民與 NICS AI 共同管理。", "立即遊玩"],
  ["fr", "fr_FR", "AquaTerra World : jeu gratuit de ferme et de construction de ville", "Cultivez du riz, bâtissez des maisons, pêchez et commercez dans un monde de 640 × 640. Gratuit dans le navigateur ou sur Android, en français.",
    "Possédez un terrain avec sa propre adresse, cultivez riz, légumes, fleurs et fruits, élevez crevettes et poissons en mer, puis vendez vos récoltes au marché de la ville. Chaque nouveau résident reçoit 1 000 Tide pour son premier terrain. La ville est gérée par ses habitants avec NICS AI.", "Jouer"],
  ["de", "de_DE", "AquaTerra World: kostenloses Farm- und Städtebauspiel", "Baue Reis an, errichte Häuser, fische und handle in einer Welt von 640 × 640 Feldern. Kostenlos im Browser oder auf Android, auf Deutsch.",
    "Besitze ein Grundstück mit eigener Adresse, baue Reis, Gemüse, Blumen und Obst an, züchte Garnelen und Fische im Meer und verkaufe die Ernte auf dem Stadtmarkt. Jeder neue Bewohner erhält 1.000 Tide für das erste Grundstück. Die Stadt wird von den Bewohnern gemeinsam mit NICS AI geführt.", "Jetzt spielen"],
  ["it", "it_IT", "AquaTerra World: gioco gratuito di fattoria e costruzione di città", "Coltiva riso, costruisci case, pesca e commercia in un mondo di 640 × 640. Gratis nel browser o su Android, in italiano.",
    "Possiedi un lotto con il suo indirizzo, coltiva riso, ortaggi, fiori e frutta, alleva gamberi e pesci in mare e vendi il raccolto al mercato cittadino. Ogni nuovo residente riceve 1.000 Tide per il primo lotto. La città è gestita dai residenti insieme a NICS AI.", "Gioca ora"],
  ["es", "es_419", "AquaTerra World: juego gratis de granja y construcción de ciudades", "Cultiva arroz, construye casas, pesca y comercia en un mundo de 640 × 640. Gratis en el navegador o en Android, en español.",
    "Ten una parcela con su propia dirección, cultiva arroz, verduras, flores y frutas, cría camarones y peces en el mar y vende la cosecha en el Mercado de la ciudad. Cada nuevo residente recibe 1,000 Tide para su primera parcela. La ciudad la gobiernan sus residentes junto con NICS AI.", "Jugar ahora"],
  ["pt", "pt_BR", "AquaTerra World: jogo grátis de fazenda e construção de cidades", "Plante arroz, construa casas, pesque e negocie em um mundo de 640 × 640. Grátis no navegador ou no Android, em português do Brasil.",
    "Tenha um lote com endereço próprio, plante arroz, verduras, flores e frutas, crie camarões e peixes no mar e venda a colheita no Mercado da cidade. Todo novo morador recebe 1.000 Tide para o primeiro lote. A cidade é governada pelos moradores junto com a NICS AI.", "Jogar agora"],
  ["ja", "ja_JP", "AquaTerra World: 稲作と街づくりの無料シミュレーションゲーム", "640 × 640マスの世界で、稲を育て、家を建て、漁に出て、取引しましょう。ブラウザでもAndroidでも無料、日本語対応。",
    "専用の住所を持つ区画を手に入れ、米、野菜、花、果物を育て、海でエビや魚を養殖し、収穫物をシティマーケットで売りましょう。新しい住民は全員、最初の区画のために1,000 Tideを受け取ります。街は住民とNICS AIが共に治めています。", "今すぐプレイ"],
  ["ko", "ko_KR", "AquaTerra World: 벼농사와 도시 건설 무료 시뮬레이션 게임", "640 × 640칸의 세계에서 벼를 기르고, 집을 짓고, 물고기를 잡고, 거래하세요. 브라우저와 Android에서 무료, 한국어 지원.",
    "나만의 주소가 있는 부지를 갖고 쌀, 채소, 꽃, 과일을 기르고, 바다에서 새우와 물고기를 키워 도시 마켓에서 수확물을 파세요. 새 주민은 모두 첫 부지를 위한 1,000 Tide를 받습니다. 도시는 주민들이 NICS AI와 함께 다스립니다.", "지금 플레이"],
  ["tr", "tr_TR", "AquaTerra World: ücretsiz çiftlik ve şehir kurma oyunu", "640 × 640 karelik bir dünyada pirinç yetiştir, evler kur, balık tut ve ticaret yap. Tarayıcıda ve Android'de ücretsiz, Türkçe.",
    "Kendi adresi olan bir arsan olsun; pirinç, sebze, çiçek ve meyve yetiştir, denizde karides ve balık üret, hasadını Şehir Pazarı'nda sat. Her yeni sakin, ilk arsası için 1.000 Tide alır. Şehri sakinler NICS AI ile birlikte yönetir.", "Hemen oyna"],
  ["th", "th_TH", "AquaTerra World: เกมทำนาและสร้างเมืองฟรี", "ปลูกข้าว สร้างบ้าน จับปลา และค้าขายในโลกขนาด 640 × 640 เล่นฟรีบนเบราว์เซอร์หรือ Android รองรับภาษาไทย",
    "เป็นเจ้าของที่ดินที่มีที่อยู่ของตัวเอง ปลูกข้าว ผัก ดอกไม้ และผลไม้ เลี้ยงกุ้งและปลาในทะเล แล้วขายผลผลิตที่ตลาดเมือง ผู้อยู่อาศัยใหม่ทุกคนได้รับ 1,000 Tide สำหรับที่ดินแปลงแรก เมืองนี้บริหารโดยผู้อยู่อาศัยร่วมกับ NICS AI", "เล่นเลย"],
  ["bg", "bg_BG", "AquaTerra World: безплатна игра с ферми и строеж на град", "Отглеждайте ориз, стройте къщи, ловете риба и търгувайте в свят 640 × 640. Безплатно в браузъра или на Android, на български.",
    "Притежавайте парцел със собствен адрес, отглеждайте ориз, зеленчуци, цветя и плодове, развъждайте скариди и риба в морето и продавайте реколтата на градския пазар. Всеки нов жител получава 1 000 Tide за първия си парцел. Градът се управлява от жителите заедно с NICS AI.", "Играй"],
  ["ar", "ar_AR", "AquaTerra World: لعبة مجانية للزراعة وبناء المدن", "ازرع الأرز وابنِ المنازل واصطد السمك وتاجر في عالم مساحته 640 × 640. مجانًا في المتصفح أو على Android وباللغة العربية.",
    "امتلك قطعة أرض بعنوانها الخاص، وازرع الأرز والخضار والزهور والفاكهة، وربِّ الروبيان والأسماك في البحر، ثم بع المحصول في سوق المدينة. يحصل كل مقيم جديد على 1,000 Tide لشراء قطعته الأولى. يدير السكان المدينة مع NICS AI.", "العب الآن"],
];
const HREFLANG = [["en", "/"], ...LANGS.map(([l]) => [l === "zh" ? "zh-Hant" : l === "pt" ? "pt-BR" : l, `/${l}/`]), ["x-default", "/"]]
  .map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${SITE}${h}" />`).join("\n    ");
const LANG_LINKS = `<nav>${[["en", "/", "English"], ["es", "/es/", "Español"], ["pt", "/pt/", "Português (Brasil)"], ["ja", "/ja/", "日本語"], ["ko", "/ko/", "한국어"], ["tr", "/tr/", "Türkçe"], ["th", "/th/", "ไทย"], ["vi", "/vi/", "Tiếng Việt"], ["id", "/id/", "Bahasa Indonesia"], ["zh", "/zh/", "繁體中文"], ["fr", "/fr/", "Français"],
  ["de", "/de/", "Deutsch"], ["it", "/it/", "Italiano"], ["bg", "/bg/", "Български"], ["ar", "/ar/", "العربية"]]
  .map(([l, h, t]) => `<a href="${h}" hreflang="${l}" style="color:#7fd4ff;margin-right:14px">${t}</a>`).join("")}</nav>`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const today = new Date().toISOString().slice(0, 10);

for (const [route, title, desc, hidden] of [...pages, ...PRIVATE]) {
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
  if (route === "/") html = html.replace("</head>", `  ${HREFLANG}\n  </head>`).replace("</main>", `${LANG_LINKS}</main>`);
  if (hidden) html = html.replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex" />');
  const dir = route === "/" ? dist : path.join(dist, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
}

for (const [lang, locale, title, desc, text, play] of LANGS) {
  const url = `${SITE}/${lang}/`;
  const t = esc(title), d = esc(desc);
  const rtl = lang === "ar" ? ' dir="rtl"' : "";
  const main = `<main${rtl} style="max-width:720px;margin:0 auto;padding:48px 20px;font:16px/1.55 system-ui,sans-serif;color:#cfd8ea;background:#070b16">` +
    `<h1 style="font-size:28px;color:#fff">${t}</h1><p>${d}</p><p>${esc(text)}</p><p><a href="/start/" style="color:#7fd4ff">${esc(play)}</a></p>` +
    `<div style="display:flex;flex-wrap:wrap;gap:12px;margin:20px 0">` +
    SHOTS.map(([src]) => `<img src="${src}" alt="AquaTerra World" width="540" height="960" loading="lazy" style="width:200px;height:auto;border-radius:12px">`).join("") +
    `</div>${LANG_LINKS}</main>`;
  const html = base
    .replace('<html lang="en">', `<html lang="${lang === "zh" ? "zh-Hant" : lang}"${rtl}>`)
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${d}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${t}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${d}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${t}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${d}`)
    .replace('<div id="root"></div>', `<div id="root">${main}</div>`)
    .replace("</head>", `  ${HREFLANG}\n    <meta property="og:locale" content="${locale}" />\n    <script type="application/ld+json">${LD}</script>\n  </head>`);
  fs.mkdirSync(path.join(dist, lang), { recursive: true });
  fs.writeFileSync(path.join(dist, lang, "index.html"), html);
}

// 404.html keeps the SPA working for every other route, but tells crawlers not to index it.
fs.writeFileSync(
  path.join(dist, "404.html"),
  base.replace('<meta name="robots" content="index, follow" />', '<meta name="robots" content="noindex" />'),
);

const urls = [...pages, ...LANGS.map(([l]) => [`/${l}`])].map(([r], i) =>
  `  <url><loc>${SITE}${r === "/" ? "/" : r + "/"}</loc><lastmod>${today}</lastmod><priority>${i === 0 ? "1.0" : "0.7"}</priority></url>`);
fs.writeFileSync(path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
console.log(`seo-pages: ${pages.length} pages, ${PRIVATE.length} for residents, ${LANGS.length} languages + sitemap.xml`);
