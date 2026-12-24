import type { Language } from "@/i18n/translations";
import type { CaravanError } from "./api";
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

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const price = (v: number) => `${v.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} TIDE`;
const span = (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
const clock = (unix: number) => new Date(unix * 1000).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });

const en = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Star Caravan",
  short: "Caravan",
  merchant: "Zahir al-Najm",
  epithet: "merchant of the Amber Stars",
  intro:
    "From a world beyond the stars, the merchant Zahir al-Najm brings his caravan through the Star Gate a few times a day. He buys harvest, sea farm catch, resources, materials and Orbit goods, and pays well for what his world needs. From his holds he sells rare lots you may not find on the City Market. He stays only a short while.",
  here: (leaves: number) => `Zahir is in First Light City · leaves in ${span(leaves)}`,
  away: (next: number, at: number) => `The caravan is beyond the stars · next arrival in ${span(next)} (${clock(at)})`,
  banner: (leaves: number) => `The Star Caravan is in town · ${span(leaves)} left`,
  bannerSoon: (next: number) => `Star Caravan arrives in ${span(next)}`,
  visit: "Visit the caravan",
  showOnMap: "Show on the map",
  schedule: "Arrivals today, your time",
  stays: (m: number) => `He stays ${m} minutes each time.`,
  greeting: [
    "Peace upon your harvest, friend. My camels have crossed seven skies for goods like yours.",
    "Ah, a trader of First Light! Show me your storehouse and I will show you the price of the stars.",
    "In my world your wheat is gold and your steel is song. Come, let us trade.",
  ],
  farewell: "My lanterns are packed. Until the stars turn again.",
  buys: "He buys",
  buysHint: "The goods his world wants most fetch a premium. He pays from the AquaTerra Reserve.",
  sells: "He sells",
  sellsHint: "Rare lots from his holds. Only while stock lasts.",
  wanted: "Wanted",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% vs Reserve` : `${pct}% vs Reserve`),
  youHave: (u: number) => `You have ${n(u)}`,
  wantsLeft: (u: number) => `Takes ${n(u)} more`,
  stockLeft: (u: number) => `${n(u)} in his holds`,
  soldOut: "Sold out",
  full: "He has enough",
  sell: "Sell",
  buy: "Buy",
  all: "All",
  purse: (got: number, cap: number) => `He can still pay you ${tide(Math.max(0, cap - got))} this visit (of ${tide(cap)}).`,
  purseCap: (u: number) => `With what is left of his purse this visit he takes at most ${n(u)}.`,
  taxNote: (pct: number) => `${pct}% of every sale to him and ${pct}% import duty on every purchase go to the State Treasury.`,
  free: (v: number) => `Free Tide: ${tide(v)}`,
  signIn: "Sign in to trade with the merchant.",
  storehouse: "Your storehouse",
  emptyStore: "Your storehouse is empty. Harvest a field or run a company first.",
  deals: "Your deals with the caravan",
  noDeals: "No deals yet.",
  dealSell: (q: number, g: string, net: number) => `Sold ${n(q)} ${g} · got ${tide(net)}`,
  dealBuy: (q: number, g: string, cost: number) => `Bought ${n(q)} ${g} · paid ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `Sold ${n(q)} ${g} for ${tide(net)} (tax ${tide(tax)} to the State Treasury)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `Bought ${n(q)} ${g} for ${tide(cost)} + ${tide(tax)} import duty`,
  traders: (k: number) => `${n(k)} ${k === 1 ? "resident has" : "residents have"} traded with him this visit`,
  farm: "Farms and market",
  errors: {
    session: "Please sign in again.",
    away: "The caravan has left. Come back at the next arrival.",
    good: "He does not trade in this.",
    units: "Check the number of units.",
    nothing: "Not enough in your storehouse.",
    demand: "He has bought all he wants of this good this visit.",
    purse: "He has paid you all he can this visit.",
    too_little: "Too little to be worth a whole TIDE.",
    not_sold: "He does not sell this good this visit.",
    stock: "Sold out.",
    insufficient: "Not enough free Tide (welcome Tide is for land only).",
    action: "Something went wrong.",
    network: "No connection to the caravan. Try again.",
  } satisfies Record<CaravanError, string>,
};

export type CaravanStrings = typeof en;

/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const spanIn = (hu: string, mu: string) => (secs: number) => {
  const mins = Math.max(0, Math.ceil(secs / 60));
  const h = Math.floor(mins / 60);
  return h > 0 ? `${h} ${hu} ${mins % 60} ${mu}` : `${mins % 60} ${mu}`;
};
const clockIn = (loc: string) => (unix: number) => new Date(unix * 1000).toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
const spV = spanIn("giờ", "phút"), spZ = spanIn("小時", "分鐘"), spI = spanIn("jam", "menit");
const ckV = clockIn("vi"), ckZ = clockIn("zh-TW"), ckI = clockIn("id");
const vi: CaravanStrings = {
  n, tide, price, span: spV, clock: ckV, title: "Đoàn Lữ Hành Sao", short: "Lữ hành", merchant: "Zahir al-Najm", epithet: "thương nhân của những Vì Sao Hổ Phách",
  intro: "Từ một thế giới bên kia các vì sao, thương nhân Zahir al-Najm đưa đoàn lữ hành qua Cổng Sao vài lần mỗi ngày. Ông mua nông sản, hải sản nuôi, tài nguyên, vật liệu và hàng từ Quỹ đạo, và trả giá cao cho những gì thế giới của ông cần. Từ khoang hàng, ông bán những lô hàng hiếm có thể không tìm thấy ở Chợ Thành phố. Ông chỉ ở lại một lúc.",
  here: (leaves: number) => `Zahir đang ở Thành phố Ánh Sáng Đầu Tiên · rời đi sau ${spV(leaves)}`,
  away: (next: number, at: number) => `Đoàn lữ hành đang ở bên kia các vì sao · tới lần sau sau ${spV(next)} (${ckV(at)})`,
  banner: (leaves: number) => `Đoàn Lữ Hành Sao đang ở thành phố · còn ${spV(leaves)}`, bannerSoon: (next: number) => `Đoàn Lữ Hành Sao tới sau ${spV(next)}`,
  visit: "Ghé đoàn lữ hành", showOnMap: "Xem trên bản đồ", schedule: "Các lần tới hôm nay, giờ của bạn", stays: (m: number) => `Mỗi lần ông ở lại ${m} phút.`,
  greeting: ["Bình an cho mùa màng của bạn, bạn ơi. Lạc đà của ta đã vượt bảy tầng trời vì những món hàng như của bạn.", "À, một thương nhân của Ánh Sáng Đầu Tiên! Cho ta xem kho của bạn, ta sẽ cho bạn thấy giá của các vì sao.", "Ở thế giới của ta, lúa mì của bạn là vàng và thép của bạn là bài ca. Nào, cùng giao thương."],
  farewell: "Đèn lồng của ta đã thu xếp xong. Hẹn gặp khi các vì sao xoay vòng lần nữa.",
  buys: "Ông mua", buysHint: "Những món thế giới của ông cần nhất được trả giá cao. Ông trả từ Quỹ Dự trữ AquaTerra.",
  sells: "Ông bán", sellsHint: "Lô hàng hiếm từ khoang của ông. Chỉ khi còn hàng.", wanted: "Đang cần",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% so với Dự trữ` : `${pct}% so với Dự trữ`), youHave: (u: number) => `Bạn có ${n(u)}`,
  wantsLeft: (u: number) => `Nhận thêm ${n(u)}`, stockLeft: (u: number) => `${n(u)} trong khoang`, soldOut: "Hết hàng", full: "Ông đã đủ", sell: "Bán", buy: "Mua", all: "Tất cả",
  purse: (got: number, cap: number) => `Lần ghé này ông còn trả bạn được ${tide(Math.max(0, cap - got))} (trên ${tide(cap)}).`,
  purseCap: (u: number) => `Với số tiền còn lại lần này, ông nhận tối đa ${n(u)}.`,
  taxNote: (pct: number) => `${pct}% mỗi lần bán cho ông và ${pct}% thuế nhập khẩu mỗi lần mua vào Ngân khố Nhà nước.`,
  free: (v: number) => `Tide khả dụng: ${tide(v)}`, signIn: "Đăng nhập để giao thương với thương nhân.", storehouse: "Kho của bạn",
  emptyStore: "Kho của bạn đang trống. Hãy thu hoạch một cánh đồng hoặc vận hành công ty trước.", deals: "Giao dịch của bạn với đoàn lữ hành", noDeals: "Chưa có giao dịch.",
  dealSell: (q: number, g: string, net: number) => `Đã bán ${n(q)} ${g} · nhận ${tide(net)}`, dealBuy: (q: number, g: string, cost: number) => `Đã mua ${n(q)} ${g} · trả ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `Đã bán ${n(q)} ${g} được ${tide(net)} (thuế ${tide(tax)} vào Ngân khố Nhà nước)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `Đã mua ${n(q)} ${g} với ${tide(cost)} + ${tide(tax)} thuế nhập khẩu`,
  traders: (k: number) => `${n(k)} cư dân đã giao dịch với ông lần này`, farm: "Nông trại và chợ",
  errors: { session: "Vui lòng đăng nhập lại.", away: "Đoàn lữ hành đã rời đi. Quay lại vào lần tới sau.", good: "Ông không buôn mặt hàng này.", units: "Kiểm tra lại số lượng.", nothing: "Kho không đủ.", demand: "Lần này ông đã mua đủ mặt hàng này.", purse: "Lần này ông đã trả bạn hết mức có thể.", too_little: "Quá ít, chưa đáng một TIDE.", not_sold: "Lần này ông không bán mặt hàng này.", stock: "Hết hàng.", insufficient: "Không đủ Tide khả dụng (Tide chào mừng chỉ dùng mua đất).", action: "Đã có lỗi.", network: "Không kết nối được với đoàn lữ hành. Thử lại." },
};
const zh: CaravanStrings = {
  n, tide, price, span: spZ, clock: ckZ, title: "星辰商隊", short: "商隊", merchant: "扎希爾·阿爾納傑姆", epithet: "琥珀星的商人",
  intro: "來自星辰彼端的世界，商人扎希爾·阿爾納傑姆每天幾次帶著商隊穿過星門。他收購農產、海洋養殖漁獲、資源、材料和軌道貨物，並為他的世界需要的東西付高價。他也從貨艙出售城市市場上可能找不到的稀有貨品。他只停留一小段時間。",
  here: (leaves: number) => `扎希爾在初光城 · ${spZ(leaves)} 後離開`,
  away: (next: number, at: number) => `商隊在星辰彼端 · ${spZ(next)} 後抵達（${ckZ(at)}）`,
  banner: (leaves: number) => `星辰商隊在城裡 · 剩 ${spZ(leaves)}`, bannerSoon: (next: number) => `星辰商隊 ${spZ(next)} 後抵達`,
  visit: "拜訪商隊", showOnMap: "在地圖上顯示", schedule: "今天的抵達時間（你的時區）", stays: (m: number) => `每次停留 ${m} 分鐘。`,
  greeting: ["願你的收成平安，朋友。我的駱駝為了像你這樣的貨物跨越了七重天。", "啊，一位初光的商人！讓我看看你的倉庫，我會告訴你星辰的價格。", "在我的世界，你的小麥是黃金，你的鋼鐵是歌謠。來吧，我們交易。"],
  farewell: "我的燈籠已收好。等星辰再次轉動時再見。",
  buys: "他收購", buysHint: "他的世界最需要的貨物能賣到高價。他用 AquaTerra 儲備付款。",
  sells: "他出售", sellsHint: "來自他貨艙的稀有貨品。售完為止。", wanted: "急需",
  vsReserve: (pct: number) => (pct >= 0 ? `比儲備價 +${pct}%` : `比儲備價 ${pct}%`), youHave: (u: number) => `你有 ${n(u)}`,
  wantsLeft: (u: number) => `還收 ${n(u)}`, stockLeft: (u: number) => `貨艙裡有 ${n(u)}`, soldOut: "售完", full: "他已收夠", sell: "賣", buy: "買", all: "全部",
  purse: (got: number, cap: number) => `這次他還能付你 ${tide(Math.max(0, cap - got))}（上限 ${tide(cap)}）。`,
  purseCap: (u: number) => `以他這次剩下的錢，最多收 ${n(u)}。`,
  taxNote: (pct: number) => `每次賣給他收 ${pct}%，每次購買收 ${pct}% 進口稅，皆歸國庫。`,
  free: (v: number) => `可用 Tide：${tide(v)}`, signIn: "登入後與商人交易。", storehouse: "你的倉庫",
  emptyStore: "你的倉庫是空的。先收成一塊田或經營一間公司。", deals: "你與商隊的交易", noDeals: "還沒有交易。",
  dealSell: (q: number, g: string, net: number) => `賣出 ${n(q)} ${g} · 得 ${tide(net)}`, dealBuy: (q: number, g: string, cost: number) => `買入 ${n(q)} ${g} · 付 ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `以 ${tide(net)} 賣出 ${n(q)} ${g}（稅 ${tide(tax)} 歸國庫）`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `以 ${tide(cost)} + ${tide(tax)} 進口稅買入 ${n(q)} ${g}`,
  traders: (k: number) => `這次已有 ${n(k)} 位居民和他交易`, farm: "農場與市場",
  errors: { session: "請重新登入。", away: "商隊已經離開。下次抵達時再來。", good: "他不交易這種貨物。", units: "請檢查數量。", nothing: "倉庫裡不夠。", demand: "這次他已經收夠這種貨物了。", purse: "這次他已付給你最多的金額。", too_little: "太少了，不足一個 TIDE。", not_sold: "這次他不賣這種貨物。", stock: "售完。", insufficient: "可用 Tide 不足（迎新 Tide 只能用來買地）。", action: "出了點問題。", network: "無法連線到商隊。請再試一次。" },
};
const id: CaravanStrings = {
  n, tide, price, span: spI, clock: ckI, title: "Karavan Bintang", short: "Karavan", merchant: "Zahir al-Najm", epithet: "saudagar dari Bintang Amber",
  intro: "Dari dunia di balik bintang, saudagar Zahir al-Najm membawa karavannya melewati Gerbang Bintang beberapa kali sehari. Ia membeli hasil panen, hasil peternakan laut, sumber daya, bahan, dan barang Orbit, dan membayar mahal untuk yang dibutuhkan dunianya. Dari palkanya ia menjual barang langka yang mungkin tidak ada di Pasar Kota. Ia hanya singgah sebentar.",
  here: (leaves: number) => `Zahir ada di Kota Cahaya Pertama · pergi dalam ${spI(leaves)}`,
  away: (next: number, at: number) => `Karavan berada di balik bintang · tiba lagi dalam ${spI(next)} (${ckI(at)})`,
  banner: (leaves: number) => `Karavan Bintang ada di kota · sisa ${spI(leaves)}`, bannerSoon: (next: number) => `Karavan Bintang tiba dalam ${spI(next)}`,
  visit: "Kunjungi karavan", showOnMap: "Tampilkan di peta", schedule: "Kedatangan hari ini, waktumu", stays: (m: number) => `Setiap kali ia singgah ${m} menit.`,
  greeting: ["Damai atas panenmu, kawan. Untaku telah melintasi tujuh langit demi barang seperti milikmu.", "Ah, pedagang Cahaya Pertama! Tunjukkan gudangmu dan akan kutunjukkan harga bintang-bintang.", "Di duniaku gandummu adalah emas dan bajamu adalah lagu. Mari, kita berdagang."],
  farewell: "Lenteraku sudah dikemas. Sampai bintang berputar lagi.",
  buys: "Ia membeli", buysHint: "Barang yang paling dicari dunianya dihargai lebih. Ia membayar dari Cadangan AquaTerra.",
  sells: "Ia menjual", sellsHint: "Barang langka dari palkanya. Selama persediaan ada.", wanted: "Dicari",
  vsReserve: (pct: number) => (pct >= 0 ? `+${pct}% dari Cadangan` : `${pct}% dari Cadangan`), youHave: (u: number) => `Kamu punya ${n(u)}`,
  wantsLeft: (u: number) => `Masih menerima ${n(u)}`, stockLeft: (u: number) => `${n(u)} di palkanya`, soldOut: "Habis", full: "Ia sudah cukup", sell: "Jual", buy: "Beli", all: "Semua",
  purse: (got: number, cap: number) => `Kunjungan ini ia masih bisa membayarmu ${tide(Math.max(0, cap - got))} (dari ${tide(cap)}).`,
  purseCap: (u: number) => `Dengan sisa uangnya kunjungan ini, ia menerima paling banyak ${n(u)}.`,
  taxNote: (pct: number) => `${pct}% dari setiap penjualan kepadanya dan ${pct}% bea impor setiap pembelian masuk ke Kas Negara.`,
  free: (v: number) => `Tide tersedia: ${tide(v)}`, signIn: "Masuk untuk berdagang dengan saudagar.", storehouse: "Gudangmu",
  emptyStore: "Gudangmu kosong. Panen ladang atau jalankan perusahaan dulu.", deals: "Transaksimu dengan karavan", noDeals: "Belum ada transaksi.",
  dealSell: (q: number, g: string, net: number) => `Menjual ${n(q)} ${g} · dapat ${tide(net)}`, dealBuy: (q: number, g: string, cost: number) => `Membeli ${n(q)} ${g} · bayar ${tide(cost)}`,
  soldToast: (q: number, g: string, net: number, tax: number) => `Menjual ${n(q)} ${g} seharga ${tide(net)} (pajak ${tide(tax)} ke Kas Negara)`,
  boughtToast: (q: number, g: string, cost: number, tax: number) => `Membeli ${n(q)} ${g} seharga ${tide(cost)} + ${tide(tax)} bea impor`,
  traders: (k: number) => `${n(k)} warga sudah berdagang dengannya kunjungan ini`, farm: "Pertanian dan pasar",
  errors: { session: "Silakan masuk lagi.", away: "Karavan sudah pergi. Kembali saat kedatangan berikutnya.", good: "Ia tidak memperdagangkan ini.", units: "Periksa jumlah unit.", nothing: "Isi gudangmu tidak cukup.", demand: "Ia sudah membeli semua yang ia mau dari barang ini kunjungan ini.", purse: "Ia sudah membayarmu sebanyak yang ia bisa kunjungan ini.", too_little: "Terlalu sedikit, belum senilai satu TIDE.", not_sold: "Ia tidak menjual barang ini kunjungan ini.", stock: "Habis.", insufficient: "Tide yang tersedia tidak cukup (Tide sambutan hanya untuk tanah).", action: "Terjadi kesalahan.", network: "Tidak ada koneksi ke karavan. Coba lagi." },
};

const fr: CaravanStrings = {
  n,
  tide,
  price,
  span,
  clock,
  title: "Caravane des Étoiles",
  short: "Caravane",
  merchant: "Zahir al-Najm",
  epithet: "marchand des Étoiles d'Ambre",
  intro: "Venu d'un monde au-delà des étoiles, le marchand Zahir al-Najm fait passer sa caravane par la Porte des Étoiles quelques fois par jour. Il achète récoltes, prises des fermes marines, ressources, matériaux et biens de l'Orbite, et paie bien ce dont son monde a besoin. De ses cales, il vend des lots rares introuvables au Marché de la ville. Il ne reste que peu de temps.",
  here: (leaves) => `Zahir est à First Light City · repart dans ${span(leaves)}`,
  away: (next, at) => `La caravane est au-delà des étoiles · prochaine arrivée dans ${span(next)} (${clock(at)})`,
  banner: (leaves) => `La Caravane des Étoiles est en ville · encore ${span(leaves)}`,
  bannerSoon: (next) => `La Caravane des Étoiles arrive dans ${span(next)}`,
  visit: "Visiter la caravane",
  showOnMap: "Voir sur la carte",
  schedule: "Arrivées aujourd'hui, à votre heure",
  stays: (m) => `Il reste ${m} minutes à chaque fois.`,
  greeting: [
    "Paix sur ta récolte, ami. Mes chameaux ont traversé sept cieux pour des marchandises comme les tiennes.",
    "Ah, un marchand de la Première Lumière ! Montre-moi ton magasin et je te montrerai le prix des étoiles.",
    "Dans mon monde, ton blé est de l'or et ton acier une chanson. Viens, commerçons.",
  ],
  farewell: "Mes lanternes sont rangées. À la prochaine rotation des étoiles.",
  buys: "Il achète",
  buysHint: "Les marchandises que son monde désire le plus se vendent avec une prime. Il paie depuis la Réserve d'AquaTerra.",
  sells: "Il vend",
  sellsHint: "Des lots rares de ses cales. Dans la limite des stocks.",
  wanted: "Recherché",
  vsReserve: (pct) => (pct >= 0 ? `+${pct} % vs Réserve` : `${pct} % vs Réserve`),
  youHave: (u) => `Vous avez ${n(u)}`,
  wantsLeft: (u) => `En prend encore ${n(u)}`,
  stockLeft: (u) => `${n(u)} dans ses cales`,
  soldOut: "Épuisé",
  full: "Il en a assez",
  sell: "Vendre",
  buy: "Acheter",
  all: "Tout",
  purse: (got, cap) => `Il peut encore vous payer ${tide(Math.max(0, cap - got))} lors de cette visite (sur ${tide(cap)}).`,
  purseCap: (u) => `Avec ce qui reste de sa bourse pour cette visite, il en prend au plus ${n(u)}.`,
  taxNote: (pct) => `${pct} % de chaque vente et ${pct} % de droits d'importation sur chaque achat vont au Trésor public.`,
  free: (v) => `Tide libres : ${tide(v)}`,
  signIn: "Connectez-vous pour commercer avec le marchand.",
  storehouse: "Votre magasin",
  emptyStore: "Votre magasin est vide. Récoltez un champ ou faites tourner une entreprise d'abord.",
  deals: "Vos affaires avec la caravane",
  noDeals: "Pas encore d'affaires.",
  dealSell: (q, g, net) => `${n(q)} ${g} vendus · reçu ${tide(net)}`,
  dealBuy: (q, g, cost) => `${n(q)} ${g} achetés · payé ${tide(cost)}`,
  soldToast: (q, g, net, tax) => `${n(q)} ${g} vendus pour ${tide(net)} (taxe ${tide(tax)} au Trésor public)`,
  boughtToast: (q, g, cost, tax) => `${n(q)} ${g} achetés pour ${tide(cost)} + ${tide(tax)} de droits d'importation`,
  traders: (k) => `${n(k)} ${k === 1 ? "résident a" : "résidents ont"} commercé avec lui lors de cette visite`,
  farm: "Fermes et marché",
  errors: {
    session: "Veuillez vous reconnecter.",
    away: "La caravane est partie. Revenez à la prochaine arrivée.",
    good: "Il ne commerce pas cela.",
    units: "Vérifiez le nombre d'unités.",
    nothing: "Pas assez dans votre magasin.",
    demand: "Il a acheté tout ce qu'il voulait de cette marchandise lors de cette visite.",
    purse: "Il vous a payé tout ce qu'il pouvait lors de cette visite.",
    too_little: "Trop peu pour valoir un TIDE entier.",
    not_sold: "Il ne vend pas cette marchandise lors de cette visite.",
    stock: "Épuisé.",
    insufficient: "Pas assez de Tide libres (les Tide de bienvenue servent uniquement aux terrains).",
    action: "Une erreur s'est produite.",
    network: "Pas de connexion à la caravane. Réessayez.",
  },
};

const registry: Partial<Record<Language, CaravanStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const caravanStrings = (lang: Language): CaravanStrings => registry[lang] ?? en;
