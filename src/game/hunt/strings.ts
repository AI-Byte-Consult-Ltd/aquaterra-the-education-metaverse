import type { Language } from "@/i18n/translations";
import type { HuntError, Heat } from "./api";
import { bg } from "./strings.bg";
import { it } from "./strings.it";
import { es } from "./strings.es";
import { pt } from "./strings.pt";
import { ja } from "./strings.ja";
import { ko } from "./strings.ko";
import { de } from "./strings.de";
import { ar } from "./strings.ar";
import { th } from "./strings.th";
import { tr } from "./strings.tr";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : m ? `${m}m ${s % 60}s` : `${s % 60}s`;
};

const en = {
  n,
  dur,
  title: "NICS Treasure Hunt",
  short: "Treasure Hunt",
  intro:
    "NICS has hidden a treasure on one plot of the city. Buy a ticket, travel to the district and dig. Every dig tells you how close you are and points the way. The first to dig it up takes the whole prize pool and a rare NICS relic for the Museum of the Sea.",
  signIn: "Sign in to join the hunt",
  hiddenIn: "The treasure is hidden in",
  prize: "Prize",
  pool: (pool: number, base: number) => `${n(pool)} from tickets + ${n(base)} from the Reserve`,
  endsIn: (s: string) => `Ends in ${s}`,
  nextIn: (s: string) => `Next hunt in ${s}`,
  hunters: (h: number, d: number) => `${h} hunter${h === 1 ? "" : "s"} · ${d} dig${d === 1 ? "" : "s"}`,
  ticket: (price: number, digs: number) => `Buy a ticket · ${n(price)} TIDE · ${digs} digs`,
  tickets: (have: number, max: number) => `Tickets ${have}/${max}`,
  digsLeft: (d: number) => `${d} dig${d === 1 ? "" : "s"} left`,
  free: (v: number) => `${n(v)} TIDE free`,
  youAreIn: (d: string) => `You are in ${d}`,
  away: (d: string) => `Travel to ${d} to dig`,
  goThere: "Go there on the map",
  tapPlot: "Tap a plot on the map to choose where to dig.",
  dig: "Dig here",
  plotNo: (id: number) => `Plot #${id}`,
  heat: { found: "Treasure!", hot: "Hot", warm: "Warm", cool: "Cool", cold: "Cold" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "north", ne: "north-east", e: "east", se: "south-east", s: "south", sw: "south-west", w: "west", nw: "north-west", "": "" } as Record<string, string>,
  digToast: (heat: string, dir: string) => (dir ? `${heat}: go ${dir}` : heat),
  foundToast: (prize: number) => `You found the treasure of NICS! +${n(prize)} TIDE`,
  relic: (name: string) => `and a NICS relic: ${name}`,
  ticketToast: "Ticket bought. Good luck!",
  wonBy: (name: string) => `Found by ${name}`,
  notFound: "Nobody found it this time. The pool waits for the next hunt.",
  legend: "Your digs",
  others: "Dug by other hunters",
  winnersTitle: "Treasure finders",
  noWinners: "No treasure found yet. Be the first.",
  yourWins: (w: number) => `You found ${w} treasure${w === 1 ? "" : "s"}`,
  rulesTitle: "How it works",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `A ticket costs ${n(r.ticket)} TIDE and gives ${r.digs} digs. Up to ${r.maxTickets} tickets a hunt. Ticket money goes to the prize pool.`,
    "You can only dig in the district where you stand. Travel there first.",
    "Hot is very close, warm is close, cool is far, cold is very far. The arrow points to the treasure. North is up.",
    `The finder wins the pool plus ${n(r.base)} TIDE from the Reserve and a rare NICS relic. A hunt lasts ${r.hours} hours; if nobody finds the treasure, the pool goes to the next hunt.`,
  ],
  relics: { prism: "NICS Prism", seed: "NICS Seed" } as Record<string, string>,
  errors: {
    session: "Please sign in again.",
    closed: "This hunt is over. The next one starts soon.",
    limit: "You already have the most tickets for this hunt.",
    insufficient: "Not enough free TIDE.",
    not_found: "Choose a land plot of the hunt's district.",
    away: "Travel to the hunt's district first.",
    no_digs: "No digs left. Buy a ticket.",
    dug: "You already dug there.",
    busy: "One moment, try again.",
    treasury_empty: "The Reserve is empty right now.",
    action: "Something went wrong.",
    network: "No connection to the city. Please try again.",
  } satisfies Record<HuntError, string>,
};

export type HuntStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: HuntStrings = {
  n, dur, title: "Săn Kho báu NICS", short: "Săn Kho báu",
  intro: "NICS đã giấu một kho báu trên một lô đất của thành phố. Mua vé, đi tới quận và đào. Mỗi lần đào cho bạn biết mình gần tới đâu và chỉ hướng. Người đầu tiên đào được sẽ nhận toàn bộ quỹ thưởng và một di vật NICS hiếm cho Bảo tàng Biển.",
  signIn: "Đăng nhập để tham gia săn", hiddenIn: "Kho báu được giấu ở", prize: "Giải thưởng",
  pool: (pool: number, base: number) => `${n(pool)} từ vé + ${n(base)} từ Quỹ Dự trữ`, endsIn: (s: string) => `Kết thúc sau ${s}`, nextIn: (s: string) => `Cuộc săn tiếp theo sau ${s}`,
  hunters: (h: number, d: number) => `${h} thợ săn · ${d} lần đào`, ticket: (price: number, digs: number) => `Mua vé · ${n(price)} TIDE · ${digs} lần đào`,
  tickets: (have: number, max: number) => `Vé ${have}/${max}`, digsLeft: (d: number) => `Còn ${d} lần đào`, free: (v: number) => `${n(v)} TIDE khả dụng`,
  youAreIn: (d: string) => `Bạn đang ở ${d}`, away: (d: string) => `Đi tới ${d} để đào`, goThere: "Đi tới đó trên bản đồ",
  tapPlot: "Chạm vào một lô đất trên bản đồ để chọn chỗ đào.", dig: "Đào ở đây", plotNo: (id: number) => `Lô #${id}`,
  heat: { found: "Kho báu!", hot: "Nóng", warm: "Ấm", cool: "Mát", cold: "Lạnh" }, heatIcon: en.heatIcon,
  dirName: { n: "bắc", ne: "đông bắc", e: "đông", se: "đông nam", s: "nam", sw: "tây nam", w: "tây", nw: "tây bắc", "": "" },
  digToast: (heat: string, dir: string) => (dir ? `${heat}: đi về hướng ${dir}` : heat),
  foundToast: (prize: number) => `Bạn đã tìm thấy kho báu của NICS! +${n(prize)} TIDE`, relic: (name: string) => `và một di vật NICS: ${name}`,
  ticketToast: "Đã mua vé. Chúc may mắn!", wonBy: (name: string) => `Tìm thấy bởi ${name}`, notFound: "Lần này không ai tìm thấy. Quỹ thưởng chờ cuộc săn tiếp theo.",
  legend: "Chỗ bạn đã đào", others: "Thợ săn khác đã đào", winnersTitle: "Người tìm thấy kho báu", noWinners: "Chưa ai tìm thấy kho báu. Hãy là người đầu tiên.",
  yourWins: (w: number) => `Bạn đã tìm thấy ${w} kho báu`, rulesTitle: "Cách chơi",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `Một vé giá ${n(r.ticket)} TIDE và cho ${r.digs} lần đào. Tối đa ${r.maxTickets} vé mỗi cuộc săn. Tiền vé vào quỹ thưởng.`,
    "Bạn chỉ đào được ở quận mình đang đứng. Hãy đi tới đó trước.",
    "Nóng là rất gần, ấm là gần, mát là xa, lạnh là rất xa. Mũi tên chỉ về phía kho báu. Hướng bắc ở phía trên.",
    `Người tìm thấy nhận quỹ thưởng cộng ${n(r.base)} TIDE từ Quỹ Dự trữ và một di vật NICS hiếm. Mỗi cuộc săn kéo dài ${r.hours} giờ; nếu không ai tìm thấy, quỹ chuyển sang cuộc săn tiếp theo.`,
  ],
  relics: { prism: "Lăng kính NICS", seed: "Hạt giống NICS" },
  errors: { session: "Vui lòng đăng nhập lại.", closed: "Cuộc săn này đã kết thúc. Cuộc săn mới sắp bắt đầu.", limit: "Bạn đã có số vé tối đa cho cuộc săn này.", insufficient: "Không đủ TIDE khả dụng.", not_found: "Chọn một lô đất trong quận của cuộc săn.", away: "Hãy đi tới quận của cuộc săn trước.", no_digs: "Hết lượt đào. Hãy mua vé.", dug: "Bạn đã đào ở đó rồi.", busy: "Chờ một chút rồi thử lại.", treasury_empty: "Quỹ Dự trữ hiện đang trống.", action: "Đã có lỗi.", network: "Không kết nối được với thành phố. Vui lòng thử lại." },
};
const zh: HuntStrings = {
  n, dur, title: "NICS 尋寶", short: "尋寶",
  intro: "NICS 在城市的某一塊地裡藏了寶藏。買一張票，前往該區挖掘。每次挖掘都會告訴你離寶藏多近，並指出方向。第一個挖到的人贏得整個獎金池，以及一件給海洋博物館的稀有 NICS 遺物。",
  signIn: "登入後參加尋寶", hiddenIn: "寶藏藏在", prize: "獎金",
  pool: (pool: number, base: number) => `門票 ${n(pool)} + 儲備 ${n(base)}`, endsIn: (s: string) => `${s} 後結束`, nextIn: (s: string) => `${s} 後下一場尋寶`,
  hunters: (h: number, d: number) => `${h} 位尋寶者 · ${d} 次挖掘`, ticket: (price: number, digs: number) => `買票 · ${n(price)} TIDE · ${digs} 次挖掘`,
  tickets: (have: number, max: number) => `門票 ${have}/${max}`, digsLeft: (d: number) => `剩 ${d} 次挖掘`, free: (v: number) => `可用 ${n(v)} TIDE`,
  youAreIn: (d: string) => `你在 ${d}`, away: (d: string) => `前往 ${d} 才能挖掘`, goThere: "在地圖上前往",
  tapPlot: "點一下地圖上的地塊，選擇挖掘地點。", dig: "在這裡挖", plotNo: (id: number) => `地塊 #${id}`,
  heat: { found: "寶藏！", hot: "很熱", warm: "溫暖", cool: "微涼", cold: "冰冷" }, heatIcon: en.heatIcon,
  dirName: { n: "北", ne: "東北", e: "東", se: "東南", s: "南", sw: "西南", w: "西", nw: "西北", "": "" },
  digToast: (heat: string, dir: string) => (dir ? `${heat}：往${dir}走` : heat),
  foundToast: (prize: number) => `你找到了 NICS 的寶藏！+${n(prize)} TIDE`, relic: (name: string) => `以及一件 NICS 遺物：${name}`,
  ticketToast: "已買票。祝好運！", wonBy: (name: string) => `由 ${name} 找到`, notFound: "這次沒有人找到。獎金池留給下一場尋寶。",
  legend: "你挖過的地方", others: "其他尋寶者挖過的", winnersTitle: "寶藏發現者", noWinners: "還沒有人找到寶藏。成為第一個吧。",
  yourWins: (w: number) => `你找到了 ${w} 個寶藏`, rulesTitle: "玩法",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `一張票 ${n(r.ticket)} TIDE，可挖 ${r.digs} 次。每場最多 ${r.maxTickets} 張票。門票收入進入獎金池。`,
    "你只能在你所在的區挖掘。請先前往該區。",
    "很熱是非常近，溫暖是近，微涼是遠，冰冷是非常遠。箭頭指向寶藏。上方是北。",
    `發現者贏得獎金池，加上儲備的 ${n(r.base)} TIDE 和一件稀有 NICS 遺物。每場尋寶持續 ${r.hours} 小時；如果沒人找到，獎金池轉入下一場。`,
  ],
  relics: { prism: "NICS 稜鏡", seed: "NICS 種子" },
  errors: { session: "請重新登入。", closed: "這場尋寶已結束。下一場即將開始。", limit: "你這場的門票已達上限。", insufficient: "可用 TIDE 不足。", not_found: "請選擇尋寶區域內的陸地地塊。", away: "請先前往尋寶的區域。", no_digs: "挖掘次數已用完。請買票。", dug: "你已經挖過那裡了。", busy: "請稍候再試。", treasury_empty: "儲備目前是空的。", action: "出了點問題。", network: "無法連線到城市，請再試一次。" },
};
const id: HuntStrings = {
  n, dur, title: "Perburuan Harta NICS", short: "Perburuan Harta",
  intro: "NICS telah menyembunyikan harta di satu petak kota. Beli tiket, pergi ke distriknya, dan gali. Setiap galian memberi tahu seberapa dekat kamu dan menunjukkan arah. Yang pertama menggalinya membawa pulang seluruh hadiah dan relik NICS langka untuk Museum Laut.",
  signIn: "Masuk untuk ikut berburu", hiddenIn: "Harta disembunyikan di", prize: "Hadiah",
  pool: (pool: number, base: number) => `${n(pool)} dari tiket + ${n(base)} dari Cadangan`, endsIn: (s: string) => `Berakhir dalam ${s}`, nextIn: (s: string) => `Perburuan berikutnya dalam ${s}`,
  hunters: (h: number, d: number) => `${h} pemburu · ${d} galian`, ticket: (price: number, digs: number) => `Beli tiket · ${n(price)} TIDE · ${digs} galian`,
  tickets: (have: number, max: number) => `Tiket ${have}/${max}`, digsLeft: (d: number) => `Sisa ${d} galian`, free: (v: number) => `${n(v)} TIDE tersedia`,
  youAreIn: (d: string) => `Kamu di ${d}`, away: (d: string) => `Pergi ke ${d} untuk menggali`, goThere: "Pergi ke sana di peta",
  tapPlot: "Ketuk petak di peta untuk memilih tempat menggali.", dig: "Gali di sini", plotNo: (id: number) => `Petak #${id}`,
  heat: { found: "Harta!", hot: "Panas", warm: "Hangat", cool: "Sejuk", cold: "Dingin" }, heatIcon: en.heatIcon,
  dirName: { n: "utara", ne: "timur laut", e: "timur", se: "tenggara", s: "selatan", sw: "barat daya", w: "barat", nw: "barat laut", "": "" },
  digToast: (heat: string, dir: string) => (dir ? `${heat}: ke arah ${dir}` : heat),
  foundToast: (prize: number) => `Kamu menemukan harta NICS! +${n(prize)} TIDE`, relic: (name: string) => `dan relik NICS: ${name}`,
  ticketToast: "Tiket dibeli. Semoga beruntung!", wonBy: (name: string) => `Ditemukan oleh ${name}`, notFound: "Kali ini tidak ada yang menemukannya. Hadiah menunggu perburuan berikutnya.",
  legend: "Galianmu", others: "Digali pemburu lain", winnersTitle: "Penemu harta", noWinners: "Belum ada harta yang ditemukan. Jadilah yang pertama.",
  yourWins: (w: number) => `Kamu menemukan ${w} harta`, rulesTitle: "Cara bermain",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `Satu tiket seharga ${n(r.ticket)} TIDE dan memberi ${r.digs} galian. Maksimal ${r.maxTickets} tiket per perburuan. Uang tiket masuk ke total hadiah.`,
    "Kamu hanya bisa menggali di distrik tempat kamu berada. Pergi ke sana dulu.",
    "Panas sangat dekat, hangat dekat, sejuk jauh, dingin sangat jauh. Panah menunjuk ke harta. Utara ada di atas.",
    `Penemu memenangkan total hadiah plus ${n(r.base)} TIDE dari Cadangan dan relik NICS langka. Perburuan berlangsung ${r.hours} jam; jika tidak ada yang menemukan harta, hadiah pindah ke perburuan berikutnya.`,
  ],
  relics: { prism: "Prisma NICS", seed: "Benih NICS" },
  errors: { session: "Silakan masuk lagi.", closed: "Perburuan ini sudah selesai. Yang berikutnya segera dimulai.", limit: "Tiketmu untuk perburuan ini sudah maksimal.", insufficient: "TIDE yang tersedia tidak cukup.", not_found: "Pilih petak darat di distrik perburuan.", away: "Pergi ke distrik perburuan dulu.", no_digs: "Galian habis. Beli tiket.", dug: "Kamu sudah menggali di sana.", busy: "Sebentar, coba lagi.", treasury_empty: "Cadangan sedang kosong.", action: "Terjadi kesalahan.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." },
};

const fr: HuntStrings = {
  n,
  dur,
  title: "Chasse au trésor de NICS",
  short: "Chasse au trésor",
  intro: "NICS a caché un trésor sur une parcelle de la ville. Achetez un ticket, rendez-vous dans le quartier et creusez. Chaque fouille vous dit à quelle distance vous êtes et indique la direction. Le premier à le déterrer remporte toute la cagnotte et une relique NICS rare pour le Musée de la Mer.",
  signIn: "Connectez-vous pour participer à la chasse",
  hiddenIn: "Le trésor est caché à",
  prize: "Prix",
  pool: (pool, base) => `${n(pool)} des tickets + ${n(base)} de la Réserve`,
  endsIn: (s) => `Se termine dans ${s}`,
  nextIn: (s) => `Prochaine chasse dans ${s}`,
  hunters: (h, d) => `${h} chasseur${h === 1 ? "" : "s"} · ${d} fouille${d === 1 ? "" : "s"}`,
  ticket: (price, digs) => `Acheter un ticket · ${n(price)} TIDE · ${digs} fouilles`,
  tickets: (have, max) => `Tickets ${have}/${max}`,
  digsLeft: (d) => `${d} fouille${d === 1 ? "" : "s"} restante${d === 1 ? "" : "s"}`,
  free: (v) => `${n(v)} TIDE libres`,
  youAreIn: (d) => `Vous êtes à ${d}`,
  away: (d) => `Allez à ${d} pour creuser`,
  goThere: "Y aller sur la carte",
  tapPlot: "Touchez une parcelle sur la carte pour choisir où creuser.",
  dig: "Creuser ici",
  plotNo: (id) => `Parcelle n° ${id}`,
  heat: { found: "Trésor !", hot: "Brûlant", warm: "Chaud", cool: "Frais", cold: "Froid" },
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" },
  dirName: { n: "le nord", ne: "le nord-est", e: "l'est", se: "le sud-est", s: "le sud", sw: "le sud-ouest", w: "l'ouest", nw: "le nord-ouest", "": "" },
  digToast: (heat, dir) => (dir ? `${heat} : allez vers ${dir}` : heat),
  foundToast: (prize) => `Vous avez trouvé le trésor de NICS ! +${n(prize)} TIDE`,
  relic: (name) => `et une relique NICS : ${name}`,
  ticketToast: "Ticket acheté. Bonne chance !",
  wonBy: (name) => `Trouvé par ${name}`,
  notFound: "Personne ne l'a trouvé cette fois. La cagnotte attend la prochaine chasse.",
  legend: "Vos fouilles",
  others: "Fouillé par d'autres chasseurs",
  winnersTitle: "Découvreurs de trésors",
  noWinners: "Aucun trésor trouvé pour l'instant. Soyez le premier.",
  yourWins: (w) => `Vous avez trouvé ${w} trésor${w === 1 ? "" : "s"}`,
  rulesTitle: "Comment ça marche",
  rules: (r) => [
    `Un ticket coûte ${n(r.ticket)} TIDE et donne ${r.digs} fouilles. Jusqu'à ${r.maxTickets} tickets par chasse. L'argent des tickets va à la cagnotte.`,
    "Vous ne pouvez creuser que dans le quartier où vous êtes. Allez-y d'abord.",
    "Brûlant : tout près, chaud : près, frais : loin, froid : très loin. La flèche pointe vers le trésor. Le nord est en haut.",
    `Le découvreur gagne la cagnotte plus ${n(r.base)} TIDE de la Réserve et une relique NICS rare. Une chasse dure ${r.hours} heures ; si personne ne trouve le trésor, la cagnotte passe à la chasse suivante.`,
  ],
  relics: { prism: "Prisme NICS", seed: "Graine NICS" },
  errors: {
    session: "Veuillez vous reconnecter.",
    closed: "Cette chasse est terminée. La prochaine commence bientôt.",
    limit: "Vous avez déjà le maximum de tickets pour cette chasse.",
    insufficient: "Pas assez de TIDE libres.",
    not_found: "Choisissez une parcelle terrestre du quartier de la chasse.",
    away: "Allez d'abord dans le quartier de la chasse.",
    no_digs: "Plus de fouilles. Achetez un ticket.",
    dug: "Vous avez déjà creusé là.",
    busy: "Un instant, réessayez.",
    treasury_empty: "La Réserve est vide pour le moment.",
    action: "Une erreur s'est produite.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, HuntStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const huntStrings = (lang: Language): HuntStrings => registry[lang] ?? en;
