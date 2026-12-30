/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */
import type { Language } from "@/i18n/translations";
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

const en = {
  network: "No connection to the city. Please try again.",
  signIn: "Sign in",
  loading: "Loading…",
  profile: "Profile",
  myPlots: {
    title: "My plots",
    summary: (plots: number, districts: number, built: number, farms: number, works: number, piers: number): string =>
      `${n(plots)} plots in ${districts} ${districts === 1 ? "district" : "districts"} · ${built} built · ${farms} farms · ${works} companies · ${piers} piers`,
    allOnMap: "All on the map",
    search: "Address or district",
    allDistricts: "All districts",
    filters: { all: "All", empty: "Open land", built: "Built", farm: "Farms", works: "Companies", pier: "Piers" } as Record<string, string>,
    noLand: ["You do not own land yet. Open the ", "world map", " and buy a plot."] as [string, string, string],
    floors: (f: number): string => `${f} floors`,
    foundation: "Foundation",
    cottage: "Cottage",
    access: { private: "private", public: "public" } as Record<string, string>,
    onMap: "On the map",
    openPlot: "Open plot",
    noMatch: "No plots match.",
  },
  invite: {
    title: "Bring a neighbour",
    viaPlay: (handle: string, gift: number, reward: number) => `Share AquaTerra with a friend. When they sign up and name you, @${handle}, they get ${n(gift)} Tide at once. When they make their first purchase, you get ${n(reward)} Tide.`,
    play: (b: number, bd: number, a: number, ad: number) => `If your friend plays on ${bd} different days, they get ${n(b)} more. If they play on ${ad} days in their first two weeks and own a plot, you get ${n(a)} too.`,
    rules: (d: number) => `The purchase reward arrives ${d} days after the purchase. Gift Tide is for spending in the world and cannot be sent on.`,
    viaLink: (gift: number, reward: number) => `A friend who joins with your link gets ${n(gift)} Tide at once. When they make their first purchase, you get ${n(reward)} Tide.`,
    copy: "Copy invite",
    copied: "Copied",
    share: "Share",
    shareText: (handle: string, gift: number) => `Join me in AquaTerra World, a living simulation world. Get the app, sign up and name me, @${handle}, in Wallet → Bring a neighbour: you get ${n(gift)} extra Tide.`,
    shareLink: (gift: number) => `Join me in AquaTerra World, a living simulation world. Sign up with my link and get ${n(gift)} extra Tide:`,
    placeholder: "Invited by? Friend's @name",
    getGift: "Get gift",
    gift: (v: number) => `Welcome gift: +${n(v)} Tide`,
    invitedBy: (who: string) => `Invited by ${who}`,
    stats: (joined: number, settled: number, earned: number) => `Joined with your invite: ${n(joined)} · settled in: ${n(settled)} · earned: ${n(earned)} Tide`,
    youWereInvited: (who: string) => ` · you were invited by ${who}`,
    errors: {
      not_found: "No resident with this name.",
      self: "That is your own name.",
      already: "You already named the friend who invited you.",
      too_late: "A friend can be named only in your first days in the world.",
      full: "This friend has invited the most neighbours already.",
      disabled: "Invites are paused right now.",
    } as Record<string, string>,
  },
  webPush: {
    title: "Stay in the loop",
    body: "Get a notification when a Tide bonus starts, the Star Caravan arrives or a storm hits the coast.",
    turnOn: "Turn on",
    notNow: "Not now",
    close: "Close",
    on: "Notifications are on. We will tell you about Tide bonuses, the Star Caravan and storms.",
  },
  plot: {
    workers: "Workers",
    lives: (people: number): string => `${people} ${people === 1 ? "person lives" : "people live"} here and work at the owner's companies and farms.`,
    company: "Company",
    buildPier: "Build a pier",
    materials: "Materials",
    storeCovers: (v: number) => `Your storehouse covers ${n(v)} TIDE of it.`,
    depot: "Missing ones come from the Builder Depot, inside the price.",
    industry: "Industry",
    workforce: "Workforce and city orders",
    jobs: (workers: number, jobs: number, pct: number) => `${workers} of ${jobs} jobs filled · output ${pct}%`,
    moreHomes: ". More homes bring more workers.",
    demolish: (pct: number) => `Demolishing returns ${pct}% of the materials and 1 to 12 tools to your storehouse.`,
  },
  firstResident: {
    label: "First Resident",
    about: "One of the first people to settle in AquaTerra. Your first Tide purchase brings a NICS Beacon for your plot as a gift.",
    buyNote: "First Resident gift: your first Tide purchase also brings a NICS Beacon for your plot (once per resident).",
  },
  promoTitle: (pct: number) => `Tide bonus: +${pct}%`,
  promoToast: (pct: number, from: string, to: string) => `Every Tide pack comes with ${pct}% extra Tide (${from} → ${to}). Limited time.`,
  promoGet: "Get Tide",
  promo: (pct: number, ends: string) => `Every Tide pack comes with ${pct}% extra Tide, added to your wallet with the purchase. Ends in ${ends}.`,
  planet: { loading: "Loading the planet…", none: "No planet with this number." },
  notFound: { text: "Oops! Page not found", home: "Return to Home" },
  state: { ideas: "Ideas for NICS", rich: "Richest residents", ideasTitle: "Ideas from residents.", ideasBody: "NICS AI collects the residents' ideas for the world and passes them to the Council. The Council puts them to the vote, and the residents decide." },
};

export type UiStrings = typeof en;

const vi: UiStrings = {
  network: "Không kết nối được với thành phố. Vui lòng thử lại.", signIn: "Đăng nhập", loading: "Đang tải…", profile: "Hồ sơ",
  myPlots: {
    title: "Lô đất của tôi", summary: (plots, districts, built, farms, works, piers) => `${n(plots)} lô ở ${districts} quận · ${built} đã xây · ${farms} trang trại · ${works} công ty · ${piers} cầu tàu`,
    allOnMap: "Xem tất cả trên bản đồ", search: "Địa chỉ hoặc quận", allDistricts: "Tất cả quận",
    filters: { all: "Tất cả", empty: "Đất trống", built: "Đã xây", farm: "Trang trại", works: "Công ty", pier: "Cầu tàu" },
    noLand: ["Bạn chưa sở hữu đất. Mở ", "bản đồ thế giới", " và mua một lô."], floors: (f) => `${f} tầng`, foundation: "Móng", cottage: "Nhà nhỏ", access: { private: "riêng", public: "công cộng" },
    onMap: "Trên bản đồ", openPlot: "Mở lô đất", noMatch: "Không có lô nào phù hợp.",
  },
  invite: {
    title: "Mời hàng xóm", viaPlay: (h, g, r) => `Chia sẻ AquaTerra với bạn bè. Khi họ đăng ký và ghi tên bạn, @${h}, họ nhận ngay ${n(g)} Tide. Khi họ mua lần đầu, bạn nhận ${n(r)} Tide.`,
    play: (b: number, bd: number, a: number, ad: number) => `Nếu bạn bè chơi trong ${bd} ngày khác nhau, họ nhận thêm ${n(b)}. Nếu họ chơi ${ad} ngày trong hai tuần đầu và có một lô đất, bạn cũng nhận ${n(a)}.`,
    rules: (d: number) => `Thưởng cho lần mua đến sau khi mua ${d} ngày. Tide quà tặng dùng để chi tiêu trong thế giới và không thể chuyển cho người khác.`,
    viaLink: (g, r) => `Bạn bè tham gia qua liên kết của bạn nhận ngay ${n(g)} Tide. Khi họ mua lần đầu, bạn nhận ${n(r)} Tide.`, copy: "Sao chép lời mời", copied: "Đã sao chép", share: "Chia sẻ",
    shareText: (h, g) => `Cùng chơi AquaTerra World, một thế giới mô phỏng sống động! Tải ứng dụng, đăng ký và ghi tên mình, @${h}, trong Ví → Mời hàng xóm: bạn nhận thêm ${n(g)} Tide.`, shareLink: (g) => `Cùng chơi AquaTerra World, một thế giới mô phỏng sống động! Đăng ký qua liên kết của mình và nhận thêm ${n(g)} Tide:`, placeholder: "Ai mời bạn? @tên của bạn bè", getGift: "Nhận quà",
    gift: (v) => `Quà chào mừng: +${n(v)} Tide`, invitedBy: (w) => `Được ${w} mời`, stats: (j, s, e) => `Tham gia qua lời mời của bạn: ${n(j)} · đã ổn định: ${n(s)} · đã kiếm: ${n(e)} Tide`, youWereInvited: (w) => ` · bạn được ${w} mời`,
    errors: { not_found: "Không có cư dân nào tên này.", self: "Đó là tên của chính bạn.", already: "Bạn đã ghi tên người bạn mời mình rồi.", too_late: "Chỉ có thể ghi tên bạn bè trong những ngày đầu ở thế giới.", full: "Người bạn này đã mời số hàng xóm tối đa.", disabled: "Lời mời đang tạm dừng." },
  },
  webPush: { title: "Không bỏ lỡ gì", body: "Nhận thông báo khi có thưởng Tide, Đoàn Lữ Hành Sao tới hoặc bão ập vào bờ.", turnOn: "Bật", notNow: "Để sau", close: "Đóng", on: "Đã bật thông báo. Chúng tôi sẽ báo cho bạn về thưởng Tide, Đoàn Lữ Hành Sao và bão." },
  plot: { workers: "Công nhân", lives: (p) => `${p} người sống ở đây và làm việc tại công ty, trang trại của chủ đất.`, company: "Công ty", buildPier: "Xây cầu tàu", materials: "Vật liệu", storeCovers: (v) => `Kho của bạn bù được ${n(v)} TIDE trong đó.`, depot: "Phần còn thiếu lấy từ Kho Thợ xây, đã tính trong giá.", industry: "Công nghiệp", workforce: "Lao động và đơn hàng thành phố", jobs: (w, j, p) => `${w} / ${j} chỗ làm có người · sản lượng ${p}%`, moreHomes: ". Thêm nhà sẽ có thêm công nhân.", demolish: (p) => `Phá dỡ sẽ trả ${p}% vật liệu và 1 đến 12 dụng cụ về kho của bạn.` },
  firstResident: { label: "Cư dân Đầu tiên", about: "Một trong những người đầu tiên định cư ở AquaTerra. Lần mua Tide đầu tiên của bạn tặng kèm một Đèn hiệu NICS cho lô đất.", buyNote: "Quà Cư dân Đầu tiên: lần mua Tide đầu tiên còn tặng một Đèn hiệu NICS cho lô đất của bạn (mỗi cư dân một lần)." },
  promoTitle: (p) => `Thưởng Tide: +${p}%`,
  promoToast: (p, a, b) => `Mỗi gói Tide được tặng thêm ${p}% Tide (${a} → ${b}). Có thời hạn.`,
  promoGet: "Nhận Tide",
  promo: (p, e) => `Mỗi gói Tide được tặng thêm ${p}% Tide, cộng vào ví khi mua. Kết thúc sau ${e}.`,
  planet: { loading: "Đang tải hành tinh…", none: "Không có hành tinh số này." }, notFound: { text: "Ôi! Không tìm thấy trang", home: "Về trang chủ" },
  state: { ideas: "Ý tưởng cho NICS", rich: "Cư dân giàu nhất", ideasTitle: "Ý tưởng từ cư dân.", ideasBody: "NICS AI thu thập ý tưởng của cư dân cho thế giới và chuyển tới Hội đồng. Hội đồng đưa ra bỏ phiếu và cư dân quyết định." },
};
const zh: UiStrings = {
  network: "無法連線到城市，請再試一次。", signIn: "登入", loading: "載入中…", profile: "個人資料",
  myPlots: {
    title: "我的地塊", summary: (plots, districts, built, farms, works, piers) => `${districts} 個區共 ${n(plots)} 塊地 · ${built} 已建 · ${farms} 農場 · ${works} 公司 · ${piers} 碼頭`,
    allOnMap: "全部在地圖上看", search: "地址或區", allDistricts: "所有區",
    filters: { all: "全部", empty: "空地", built: "已建", farm: "農場", works: "公司", pier: "碼頭" },
    noLand: ["你還沒有土地。打開", "世界地圖", "買一塊地。"], floors: (f) => `${f} 層`, foundation: "地基", cottage: "小屋", access: { private: "私人", public: "公共" },
    onMap: "在地圖上", openPlot: "打開地塊", noMatch: "沒有符合的地塊。",
  },
  invite: {
    title: "邀請鄰居", viaPlay: (h, g, r) => `把 AquaTerra 分享給朋友。他們註冊時填上你的名字 @${h}，立刻得到 ${n(g)} Tide。他們第一次購買時，你得到 ${n(r)} Tide。`,
    play: (b: number, bd: number, a: number, ad: number) => `朋友在 ${bd} 個不同的日子遊玩，會再得到 ${n(b)}。如果他們在頭兩週內玩滿 ${ad} 天並擁有一塊地，你也會得到 ${n(a)}。`,
    rules: (d: number) => `購買獎勵會在購買 ${d} 天後送達。禮物 Tide 只能在世界中使用，不能轉送。`,
    viaLink: (g, r) => `朋友用你的連結加入，立刻得到 ${n(g)} Tide。他們第一次購買時，你得到 ${n(r)} Tide。`, copy: "複製邀請", copied: "已複製", share: "分享",
    shareText: (h, g) => `一起來玩 AquaTerra World，一個活生生的模擬世界！下載 App、註冊，並在 錢包 → 邀請鄰居 填上我的名字 @${h}：你會額外得到 ${n(g)} Tide。`, shareLink: (g) => `一起來玩 AquaTerra World，一個活生生的模擬世界！用我的連結註冊，額外得到 ${n(g)} Tide：`, placeholder: "誰邀請你？朋友的 @名稱", getGift: "領取禮物",
    gift: (v) => `迎新禮物：+${n(v)} Tide`, invitedBy: (w) => `由 ${w} 邀請`, stats: (j, s, e) => `透過你的邀請加入：${n(j)} · 已定居：${n(s)} · 已賺取：${n(e)} Tide`, youWereInvited: (w) => ` · 你是由 ${w} 邀請的`,
    errors: { not_found: "沒有這個名字的居民。", self: "這是你自己的名字。", already: "你已經填過邀請你的朋友了。", too_late: "只能在進入世界的頭幾天填寫邀請你的朋友。", full: "這位朋友邀請的鄰居已達上限。", disabled: "邀請目前暫停。" },
  },
  webPush: { title: "掌握最新動態", body: "Tide 加碼開始、星辰商隊抵達或暴風雨襲擊海岸時通知你。", turnOn: "開啟", notNow: "稍後", close: "關閉", on: "通知已開啟。我們會告訴你 Tide 加碼、星辰商隊和暴風雨的消息。" },
  plot: { workers: "工人", lives: (p) => `${p} 人住在這裡，在地主的公司和農場工作。`, company: "公司", buildPier: "建造碼頭", materials: "材料", storeCovers: (v) => `你的倉庫抵掉其中 ${n(v)} TIDE。`, depot: "缺少的由建材倉庫提供，已含在價格內。", industry: "產業", workforce: "勞動力與城市訂單", jobs: (w, j, p) => `${j} 個職位中 ${w} 個有人 · 產出 ${p}%`, moreHomes: "。更多住宅帶來更多工人。", demolish: (p) => `拆除會把 ${p}% 的材料和 1 到 12 件工具退回你的倉庫。` },
  firstResident: { label: "首批居民", about: "最早在 AquaTerra 定居的人之一。你第一次購買 Tide 會附贈一座 NICS 信標給你的地塊。", buyNote: "首批居民禮物：第一次購買 Tide 還會附贈一座 NICS 信標給你的地塊（每位居民一次）。" },
  promoTitle: (p) => `Tide 加贈：+${p}%`,
  promoToast: (p, a, b) => `每個 Tide 套組加贈 ${p}% Tide（${a} → ${b}）。限時活動。`,
  promoGet: "取得 Tide",
  promo: (p, e) => `每個 Tide 套組加贈 ${p}% Tide，購買時加入你的錢包。${e} 後結束。`,
  planet: { loading: "正在載入行星…", none: "沒有這個編號的行星。" }, notFound: { text: "糟糕！找不到頁面", home: "回到首頁" },
  state: { ideas: "給 NICS 的點子", rich: "最富有的居民", ideasTitle: "居民的點子。", ideasBody: "NICS AI 收集居民對世界的點子並轉交議會。議會交付投票，由居民決定。" },
};
const id: UiStrings = {
  network: "Tidak ada koneksi ke kota. Silakan coba lagi.", signIn: "Masuk", loading: "Memuat…", profile: "Profil",
  myPlots: {
    title: "Petakku", summary: (plots, districts, built, farms, works, piers) => `${n(plots)} petak di ${districts} distrik · ${built} dibangun · ${farms} ladang · ${works} perusahaan · ${piers} dermaga`,
    allOnMap: "Semua di peta", search: "Alamat atau distrik", allDistricts: "Semua distrik",
    filters: { all: "Semua", empty: "Tanah kosong", built: "Dibangun", farm: "Ladang", works: "Perusahaan", pier: "Dermaga" },
    noLand: ["Kamu belum punya tanah. Buka ", "peta dunia", " dan beli petak."], floors: (f) => `${f} lantai`, foundation: "Fondasi", cottage: "Pondok", access: { private: "pribadi", public: "umum" },
    onMap: "Di peta", openPlot: "Buka petak", noMatch: "Tidak ada petak yang cocok.",
  },
  invite: {
    title: "Ajak tetangga", viaPlay: (h, g, r) => `Bagikan AquaTerra ke teman. Saat mereka mendaftar dan menyebut namamu, @${h}, mereka langsung dapat ${n(g)} Tide. Saat mereka membeli pertama kali, kamu dapat ${n(r)} Tide.`,
    play: (b: number, bd: number, a: number, ad: number) => `Jika temanmu bermain di ${bd} hari yang berbeda, mereka dapat ${n(b)} lagi. Jika mereka bermain ${ad} hari dalam dua minggu pertama dan punya petak, kamu juga dapat ${n(a)}.`,
    rules: (d: number) => `Hadiah pembelian tiba ${d} hari setelah pembelian. Tide hadiah dipakai di dalam dunia dan tidak bisa dikirim ke orang lain.`,
    viaLink: (g, r) => `Teman yang bergabung lewat tautanmu langsung dapat ${n(g)} Tide. Saat mereka membeli pertama kali, kamu dapat ${n(r)} Tide.`, copy: "Salin undangan", copied: "Disalin", share: "Bagikan",
    shareText: (h, g) => `Ayo main AquaTerra World, dunia simulasi yang hidup! Unduh aplikasinya, daftar, lalu sebut namaku, @${h}, di Dompet → Ajak tetangga: kamu dapat ${n(g)} Tide tambahan.`, shareLink: (g) => `Ayo main AquaTerra World, dunia simulasi yang hidup! Daftar lewat tautanku dan dapatkan ${n(g)} Tide tambahan:`, placeholder: "Diundang siapa? @nama teman", getGift: "Ambil hadiah",
    gift: (v) => `Hadiah sambutan: +${n(v)} Tide`, invitedBy: (w) => `Diundang oleh ${w}`, stats: (j, s, e) => `Bergabung lewat undanganmu: ${n(j)} · sudah menetap: ${n(s)} · didapat: ${n(e)} Tide`, youWereInvited: (w) => ` · kamu diundang oleh ${w}`,
    errors: { not_found: "Tidak ada warga dengan nama ini.", self: "Itu namamu sendiri.", already: "Kamu sudah menyebut teman yang mengundangmu.", too_late: "Teman hanya bisa disebut di hari-hari pertamamu di dunia ini.", full: "Teman ini sudah mengundang tetangga terbanyak.", disabled: "Undangan sedang dijeda." },
  },
  webPush: { title: "Tetap terkini", body: "Dapatkan notifikasi saat bonus Tide dimulai, Karavan Bintang tiba, atau badai menerjang pantai.", turnOn: "Aktifkan", notNow: "Nanti saja", close: "Tutup", on: "Notifikasi aktif. Kami akan memberitahumu soal bonus Tide, Karavan Bintang, dan badai." },
  plot: { workers: "Pekerja", lives: (p) => `${p} orang tinggal di sini dan bekerja di perusahaan dan ladang pemilik.`, company: "Perusahaan", buildPier: "Bangun dermaga", materials: "Bahan", storeCovers: (v) => `Gudangmu menutup ${n(v)} TIDE darinya.`, depot: "Yang kurang diambil dari Depo Pembangun, sudah termasuk harga.", industry: "Industri", workforce: "Tenaga kerja dan order kota", jobs: (w, j, p) => `${w} dari ${j} pekerjaan terisi · hasil ${p}%`, moreHomes: ". Lebih banyak rumah membawa lebih banyak pekerja.", demolish: (p) => `Membongkar mengembalikan ${p}% bahan dan 1 sampai 12 alat ke gudangmu.` },
  firstResident: { label: "Warga Pertama", about: "Salah satu orang pertama yang menetap di AquaTerra. Pembelian Tide pertamamu memberi hadiah Suar NICS untuk petakmu.", buyNote: "Hadiah Warga Pertama: pembelian Tide pertamamu juga memberi Suar NICS untuk petakmu (sekali per warga)." },
  promoTitle: (p) => `Bonus Tide: +${p}%`,
  promoToast: (p, a, b) => `Setiap paket Tide berisi ${p}% Tide tambahan (${a} → ${b}). Waktu terbatas.`,
  promoGet: "Dapatkan Tide",
  promo: (p, e) => `Setiap paket Tide berisi ${p}% Tide tambahan, masuk ke dompetmu saat membeli. Berakhir dalam ${e}.`,
  planet: { loading: "Memuat planet…", none: "Tidak ada planet dengan nomor ini." }, notFound: { text: "Ups! Halaman tidak ditemukan", home: "Kembali ke Beranda" },
  state: { ideas: "Ide untuk NICS", rich: "Warga terkaya", ideasTitle: "Ide dari warga.", ideasBody: "NICS AI mengumpulkan ide warga untuk dunia dan meneruskannya ke Dewan. Dewan mengajukannya ke pemungutan suara, dan warga yang memutuskan." },
};
const fr: UiStrings = {
  network: "Pas de connexion à la ville. Veuillez réessayer.", signIn: "Se connecter", loading: "Chargement…", profile: "Profil",
  myPlots: {
    title: "Mes parcelles", summary: (plots, districts, built, farms, works, piers) => `${n(plots)} parcelles dans ${districts} quartier${districts === 1 ? "" : "s"} · ${built} construites · ${farms} fermes · ${works} entreprises · ${piers} pontons`,
    allOnMap: "Tout sur la carte", search: "Adresse ou quartier", allDistricts: "Tous les quartiers",
    filters: { all: "Toutes", empty: "Terrain libre", built: "Construites", farm: "Fermes", works: "Entreprises", pier: "Pontons" },
    noLand: ["Vous ne possédez pas encore de terrain. Ouvrez la ", "carte du monde", " et achetez une parcelle."], floors: (f) => `${f} étages`, foundation: "Fondations", cottage: "Maisonnette", access: { private: "privé", public: "public" },
    onMap: "Sur la carte", openPlot: "Ouvrir la parcelle", noMatch: "Aucune parcelle ne correspond.",
  },
  invite: {
    title: "Inviter un voisin", viaPlay: (h, g, r) => `Partagez AquaTerra avec un ami. Quand il s'inscrit et indique votre nom, @${h}, il reçoit tout de suite ${n(g)} Tide. À son premier achat, vous recevez ${n(r)} Tide.`,
    play: (b: number, bd: number, a: number, ad: number) => `Si votre ami joue ${bd} jours différents, il reçoit ${n(b)} de plus. S'il joue ${ad} jours pendant ses deux premières semaines et possède une parcelle, vous recevez aussi ${n(a)}.`,
    rules: (d: number) => `La récompense d'achat arrive ${d} jours après l'achat. Les Tide offerts se dépensent dans le monde et ne peuvent pas être envoyés.`,
    viaLink: (g, r) => `Un ami qui rejoint le jeu avec votre lien reçoit tout de suite ${n(g)} Tide. À son premier achat, vous recevez ${n(r)} Tide.`, copy: "Copier l'invitation", copied: "Copié", share: "Partager",
    shareText: (h, g) => `Rejoins-moi dans AquaTerra World, un monde de simulation vivant ! Installe l'appli, inscris-toi et indique mon nom, @${h}, dans Portefeuille → Inviter un voisin : tu reçois ${n(g)} Tide en plus.`, shareLink: (g) => `Rejoins-moi dans AquaTerra World, un monde de simulation vivant ! Inscris-toi avec mon lien et reçois ${n(g)} Tide en plus :`, placeholder: "Invité par ? @nom de l'ami", getGift: "Recevoir le cadeau",
    gift: (v) => `Cadeau de bienvenue : +${n(v)} Tide`, invitedBy: (w) => `Invité par ${w}`, stats: (j, s, e) => `Venus grâce à votre invitation : ${n(j)} · installés : ${n(s)} · gagnés : ${n(e)} Tide`, youWereInvited: (w) => ` · vous avez été invité par ${w}`,
    errors: { not_found: "Aucun résident à ce nom.", self: "C'est votre propre nom.", already: "Vous avez déjà indiqué l'ami qui vous a invité.", too_late: "Un ami ne peut être indiqué que pendant vos premiers jours dans le monde.", full: "Cet ami a déjà invité le maximum de voisins.", disabled: "Les invitations sont suspendues pour le moment." },
  },
  webPush: { title: "Restez informé", body: "Recevez une notification quand un bonus de Tide commence, que la Caravane des étoiles arrive ou qu'une tempête frappe la côte.", turnOn: "Activer", notNow: "Plus tard", close: "Fermer", on: "Notifications activées. Nous vous préviendrons des bonus de Tide, de la Caravane des étoiles et des tempêtes." },
  plot: { workers: "Travailleurs", lives: (p) => `${p} ${p === 1 ? "personne vit" : "personnes vivent"} ici et travaillent dans les entreprises et fermes du propriétaire.`, company: "Entreprise", buildPier: "Construire un ponton", materials: "Matériaux", storeCovers: (v) => `Votre entrepôt en couvre ${n(v)} TIDE.`, depot: "Ce qui manque vient du Dépôt des bâtisseurs, compris dans le prix.", industry: "Industrie", workforce: "Main-d'œuvre et commandes de la ville", jobs: (w, j, p) => `${w} emplois pourvus sur ${j} · production ${p} %`, moreHomes: ". Plus de logements amènent plus de travailleurs.", demolish: (p) => `La démolition rend ${p} % des matériaux et 1 à 12 outils à votre entrepôt.` },
  firstResident: { label: "Premier résident", about: "L'une des premières personnes à s'installer dans AquaTerra. Votre premier achat de Tide offre une Balise NICS pour votre parcelle.", buyNote: "Cadeau du Premier résident : votre premier achat de Tide offre aussi une Balise NICS pour votre parcelle (une fois par résident)." },
  promoTitle: (p) => `Bonus Tide : +${p} %`,
  promoToast: (p, a, b) => `Chaque pack de Tide contient ${p} % de Tide en plus (${a} → ${b}). Durée limitée.`,
  promoGet: "Obtenir des Tide",
  promo: (p, e) => `Chaque pack de Tide contient ${p} % de Tide en plus, ajoutés à votre portefeuille à l'achat. Fin dans ${e}.`,
  planet: { loading: "Chargement de la planète…", none: "Aucune planète avec ce numéro." }, notFound: { text: "Oups ! Page introuvable", home: "Retour à l'accueil" },
  state: { ideas: "Idées pour NICS", rich: "Résidents les plus riches", ideasTitle: "Idées des résidents.", ideasBody: "NICS AI recueille les idées des résidents pour le monde et les transmet au Conseil. Le Conseil les soumet au vote et les résidents décident." },
};

const registry: Partial<Record<Language, UiStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const uiStrings = (lang: Language): UiStrings => registry[lang] ?? en;
