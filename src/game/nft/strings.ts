import type { Language } from "@/i18n/translations";
import type { NftError, NftKind } from "./api";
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

const en = {
  n,
  title: "NFT Homes",
  short: "NFT Homes",
  intro:
    "Own a house, a villa or a hotel from the AquaTerra collection on Crypto.com? Link your Crypto.com NFT profile and every copy you hold comes into the world: buildings stand ready on your plot and earn TIDE, vehicles and boats park at your home, decor stands in your garden.",
  copiesNote: "Every copy counts on its own: ten copies of a house are ten houses.",
  rules: (home: number, business: number, landmark: number, mult: number, days: number) =>
    `A home earns ${home} TIDE a day, a business ${business}, a landmark ${landmark}; a one-of-a-kind item ${mult}×. Income waits up to ${days} days.`,
  kinds: { home: "Home", business: "Business", landmark: "Landmark", vehicle: "Vehicle", boat: "Boat", decor: "Decor", keepsake: "Keepsake" } as Record<NftKind, string>,
  kindsMany: { home: "Homes", business: "Businesses", landmark: "Landmarks", vehicle: "Vehicles", boat: "Boats", decor: "Decor", keepsake: "Keepsakes" } as Record<NftKind, string>,
  kindEmoji: { home: "🏡", business: "🏨", landmark: "🏰", vehicle: "🚗", boat: "⛵", decor: "🪴", keepsake: "🎁" } as Record<NftKind, string>,
  whatItDoes: {
    home: "Stands on a plot as your house",
    business: "Stands on a plot as your business",
    landmark: "Stands on a plot as a landmark",
    vehicle: "Parks at your home",
    boat: "Moors at your pier or shore",
    decor: "Stands in the garden of a plot",
    keepsake: "Kept in your collection",
  } as Record<NftKind, string>,
  perDay: (v: number) => `${n(v)} TIDE a day`,
  copies: (c: number) => (c === 1 ? "One of a kind" : `${c} copies`),
  copyOf: (i: number, c: number) => `Copy ${i} of ${c}`,
  inWorld: (k: number) => `${k} in the world`,
  link: {
    title: "Link your Crypto.com NFT profile",
    step1: "Your Crypto.com NFT username (from your profile link, crypto.com/nft/profile/…)",
    placeholder: "username",
    getCode: "Get my code",
    step2: (code: string) => `Put ${code} anywhere in the bio of your Crypto.com NFT profile (Edit profile), save, then press Check.`,
    step3: "You can remove the code from your bio right after. The code is valid 30 minutes.",
    check: "Check my profile",
    linked: (u: string) => `Linked to Crypto.com profile @${u}`,
    refresh: "Check my copies again",
    refreshNote: "New copies appear within 3 hours by themselves; press to check now.",
    unlink: "Unlink",
    unlinkSure: "Unlink? Your NFT things leave the world until you link again.",
    signIn: "Sign in to link your profile.",
  },
  tabs: { mine: "My NFTs", catalog: "Collection" } as Record<string, string>,
  mineEmpty: "No copies of the collection on this profile yet.",
  catalogNote: (items: number, copies: number) => `${n(items)} items, ${n(copies)} copies. New items appear here by themselves.`,
  search: "Search the collection",
  all: "All",
  placeOn: "Place on…",
  onPlot: (a: string) => `On ${a}`,
  inStore: "In your storeroom",
  atHome: "At your home",
  remove: "Take back",
  pending: (v: number) => `Income waiting: ${n(v)} TIDE`,
  collect: "Collect",
  noPlots: "Buy a plot first to place it.",
  plotBusy: "has a building",
  plotTaken: "has an NFT building",
  video: "Play",
  onCdc: "On Crypto.com",
  founder: "Founder: what is this item?",
  toast: {
    code: "Your code is ready.",
    linked: (u: string, k: number) => `Linked to @${u}. ${k} ${k === 1 ? "copy" : "copies"} found.`,
    claimed: (k: number) => (k ? `${k} new ${k === 1 ? "copy" : "copies"} found.` : "Up to date."),
    placed: "It stands in the world now.",
    removed: "Back in your storeroom.",
    collected: (v: number) => `${n(v)} TIDE collected`,
    unlinked: "Profile unlinked.",
    kind: "Kind changed.",
  },
  plot: {
    title: "NFT building",
    by: (o: string) => `Owner: ${o}`,
    yours: "Yours",
    place: "Place an NFT building here",
    none: "None of your NFT buildings is free. See NFT Homes.",
    open: "NFT Homes",
  },
  errors: {
    session: "Please sign in again.",
    username: "That username does not look right.",
    taken: "That Crypto.com profile is linked to another resident.",
    no_code: "Get a new code first.",
    not_linked: "Link your Crypto.com profile first.",
    too_many: "Too many checks this hour. Please try again later.",
    not_found: "Not found, it may be gone.",
    nothing: "Nothing to collect yet.",
    kind: "This item cannot stand on a plot.",
    not_owner: "That is not your plot.",
    placed: "It is already there.",
    full: "This plot has no room for it.",
    site: "Nothing can be built on this plot.",
    built: "A building stands on this plot.",
    forbidden: "Only the Founder can do that.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    no_profile: "That Crypto.com profile was not found. Check the username.",
    no_match: "The code is not in your bio yet. Save your profile and try again.",
    cdc_down: "Crypto.com did not answer. Please try again in a minute.",
    network: "No connection to the city. Please try again.",
  } as Record<NftError, string>,
};

export type NftStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: NftStrings = {
  n, title: "Nhà NFT", short: "Nhà NFT",
  intro: "Bạn sở hữu nhà, biệt thự hay khách sạn từ bộ sưu tập AquaTerra trên Crypto.com? Liên kết hồ sơ NFT Crypto.com và mọi bản bạn giữ sẽ vào thế giới: công trình sẵn sàng trên lô đất của bạn và sinh TIDE, xe và thuyền đỗ ở nhà bạn, đồ trang trí đặt trong vườn.",
  copiesNote: "Mỗi bản được tính riêng: mười bản của một ngôi nhà là mười ngôi nhà.",
  rules: (home: number, business: number, landmark: number, mult: number, days: number) => `Nhà ở sinh ${home} TIDE một ngày, doanh nghiệp ${business}, công trình biểu tượng ${landmark}; vật phẩm độc nhất ×${mult}. Thu nhập được giữ tối đa ${days} ngày.`,
  kinds: { home: "Nhà ở", business: "Doanh nghiệp", landmark: "Công trình biểu tượng", vehicle: "Xe", boat: "Thuyền", decor: "Trang trí", keepsake: "Kỷ vật" } as Record<NftKind, string>,
  kindsMany: { home: "Nhà ở", business: "Doanh nghiệp", landmark: "Công trình biểu tượng", vehicle: "Xe", boat: "Thuyền", decor: "Trang trí", keepsake: "Kỷ vật" } as Record<NftKind, string>,
  kindEmoji: en.kindEmoji,
  whatItDoes: { home: "Đứng trên lô đất làm nhà của bạn", business: "Đứng trên lô đất làm doanh nghiệp của bạn", landmark: "Đứng trên lô đất làm công trình biểu tượng", vehicle: "Đỗ ở nhà bạn", boat: "Neo ở cầu tàu hoặc bờ biển của bạn", decor: "Đặt trong vườn của một lô", keepsake: "Giữ trong bộ sưu tập của bạn" } as Record<NftKind, string>,
  perDay: (v: number) => `${n(v)} TIDE một ngày`, copies: (c: number) => (c === 1 ? "Độc nhất" : `${c} bản`), copyOf: (i: number, c: number) => `Bản ${i} / ${c}`, inWorld: (k: number) => `${k} trong thế giới`,
  link: { title: "Liên kết hồ sơ NFT Crypto.com", step1: "Tên người dùng NFT Crypto.com của bạn (từ liên kết hồ sơ, crypto.com/nft/profile/…)", placeholder: "tên người dùng", getCode: "Lấy mã của tôi", step2: (code: string) => `Đặt ${code} ở bất kỳ đâu trong phần giới thiệu hồ sơ NFT Crypto.com (Edit profile), lưu lại, rồi bấm Kiểm tra.`, step3: "Bạn có thể xóa mã khỏi phần giới thiệu ngay sau đó. Mã có hiệu lực 30 phút.", check: "Kiểm tra hồ sơ", linked: (u: string) => `Đã liên kết với hồ sơ Crypto.com @${u}`, refresh: "Kiểm tra lại các bản của tôi", refreshNote: "Bản mới tự xuất hiện trong vòng 3 giờ; bấm để kiểm tra ngay.", unlink: "Hủy liên kết", unlinkSure: "Hủy liên kết? Đồ NFT của bạn sẽ rời thế giới cho tới khi bạn liên kết lại.", signIn: "Đăng nhập để liên kết hồ sơ." },
  tabs: { mine: "NFT của tôi", catalog: "Bộ sưu tập" } as Record<string, string>, mineEmpty: "Hồ sơ này chưa có bản nào của bộ sưu tập.",
  catalogNote: (items: number, copies: number) => `${n(items)} vật phẩm, ${n(copies)} bản. Vật phẩm mới tự xuất hiện ở đây.`, search: "Tìm trong bộ sưu tập", all: "Tất cả", placeOn: "Đặt lên…", onPlot: (a: string) => `Tại ${a}`, inStore: "Trong kho của bạn", atHome: "Ở nhà bạn", remove: "Lấy lại",
  pending: (v: number) => `Thu nhập đang chờ: ${n(v)} TIDE`, collect: "Nhận", noPlots: "Hãy mua một lô đất trước để đặt.", plotBusy: "đã có công trình", plotTaken: "đã có công trình NFT", video: "Phát", onCdc: "Trên Crypto.com", founder: en.founder,
  toast: { code: "Mã của bạn đã sẵn sàng.", linked: (u: string, k: number) => `Đã liên kết với @${u}. Tìm thấy ${k} bản.`, claimed: (k: number) => (k ? `Tìm thấy ${k} bản mới.` : "Đã cập nhật."), placed: "Nó đã đứng trong thế giới.", removed: "Đã về kho của bạn.", collected: (v: number) => `Đã nhận ${n(v)} TIDE`, unlinked: "Đã hủy liên kết hồ sơ.", kind: "Đã đổi loại." },
  plot: { title: "Công trình NFT", by: (o: string) => `Chủ: ${o}`, yours: "Của bạn", place: "Đặt công trình NFT ở đây", none: "Không công trình NFT nào của bạn còn trống. Xem Nhà NFT.", open: "Nhà NFT" },
  errors: { session: "Vui lòng đăng nhập lại.", username: "Tên người dùng có vẻ không đúng.", taken: "Hồ sơ Crypto.com này đã liên kết với cư dân khác.", no_code: "Hãy lấy mã mới trước.", not_linked: "Hãy liên kết hồ sơ Crypto.com trước.", too_many: "Kiểm tra quá nhiều lần trong giờ này. Vui lòng thử lại sau.", not_found: "Không tìm thấy, có thể đã mất.", nothing: "Chưa có gì để nhận.", kind: "Vật phẩm này không đặt được trên lô đất.", not_owner: "Đây không phải lô đất của bạn.", placed: "Nó đã ở đó rồi.", full: "Lô này không còn chỗ.", site: "Không thể xây gì trên lô này.", built: "Lô này đã có công trình.", forbidden: "Chỉ Nhà sáng lập mới làm được việc này.", treasury_empty: "Quỹ Dự trữ hiện đã hết.", action: "Không thực hiện được.", no_profile: "Không tìm thấy hồ sơ Crypto.com này. Kiểm tra tên người dùng.", no_match: "Mã chưa có trong phần giới thiệu. Lưu hồ sơ rồi thử lại.", cdc_down: "Crypto.com chưa phản hồi. Vui lòng thử lại sau một phút.", network: "Không kết nối được với thành phố. Vui lòng thử lại." } as Record<NftError, string>,
};
const zh: NftStrings = {
  n, title: "NFT 住宅", short: "NFT 住宅",
  intro: "擁有 Crypto.com 上 AquaTerra 系列的房屋、別墅或飯店？連結你的 Crypto.com NFT 個人檔案，你持有的每一份都會進入世界：建築直接立在你的地塊上並賺取 TIDE，車輛和船停在你家，裝飾擺在你的花園裡。",
  copiesNote: "每一份都單獨計算：一棟房屋的十份就是十棟房屋。",
  rules: (home: number, business: number, landmark: number, mult: number, days: number) => `住宅每天賺 ${home} TIDE，商業 ${business}，地標 ${landmark}；獨一無二的物品 ${mult} 倍。收入最多保留 ${days} 天。`,
  kinds: { home: "住宅", business: "商業", landmark: "地標", vehicle: "車輛", boat: "船", decor: "裝飾", keepsake: "紀念品" } as Record<NftKind, string>,
  kindsMany: { home: "住宅", business: "商業", landmark: "地標", vehicle: "車輛", boat: "船", decor: "裝飾", keepsake: "紀念品" } as Record<NftKind, string>,
  kindEmoji: en.kindEmoji,
  whatItDoes: { home: "作為你的房子立在地塊上", business: "作為你的商家立在地塊上", landmark: "作為地標立在地塊上", vehicle: "停在你家", boat: "停泊在你的碼頭或岸邊", decor: "擺在地塊的花園裡", keepsake: "保存在你的收藏中" } as Record<NftKind, string>,
  perDay: (v: number) => `每天 ${n(v)} TIDE`, copies: (c: number) => (c === 1 ? "獨一無二" : `${c} 份`), copyOf: (i: number, c: number) => `第 ${i} / ${c} 份`, inWorld: (k: number) => `世界中有 ${k} 份`,
  link: { title: "連結你的 Crypto.com NFT 個人檔案", step1: "你的 Crypto.com NFT 使用者名稱（來自個人檔案連結 crypto.com/nft/profile/…）", placeholder: "使用者名稱", getCode: "取得我的代碼", step2: (code: string) => `把 ${code} 放在 Crypto.com NFT 個人檔案簡介的任何位置（Edit profile），儲存後按「檢查」。`, step3: "之後可以立刻把代碼從簡介中刪除。代碼 30 分鐘內有效。", check: "檢查我的檔案", linked: (u: string) => `已連結 Crypto.com 檔案 @${u}`, refresh: "再次檢查我的收藏", refreshNote: "新的份數會在 3 小時內自動出現；按一下立即檢查。", unlink: "取消連結", unlinkSure: "取消連結？在你重新連結前，你的 NFT 物品會離開世界。", signIn: "登入後即可連結個人檔案。" },
  tabs: { mine: "我的 NFT", catalog: "系列" } as Record<string, string>, mineEmpty: "這個檔案還沒有此系列的任何一份。",
  catalogNote: (items: number, copies: number) => `${n(items)} 件物品，${n(copies)} 份。新物品會自動出現在這裡。`, search: "搜尋系列", all: "全部", placeOn: "放到…", onPlot: (a: string) => `位於 ${a}`, inStore: "在你的倉庫中", atHome: "在你家", remove: "收回",
  pending: (v: number) => `待領收入：${n(v)} TIDE`, collect: "領取", noPlots: "先買一塊地才能放置。", plotBusy: "已有建築", plotTaken: "已有 NFT 建築", video: "播放", onCdc: "在 Crypto.com 上", founder: en.founder,
  toast: { code: "你的代碼已準備好。", linked: (u: string, k: number) => `已連結 @${u}。找到 ${k} 份。`, claimed: (k: number) => (k ? `找到 ${k} 份新的。` : "已是最新。"), placed: "它已經立在世界中了。", removed: "已收回倉庫。", collected: (v: number) => `已領取 ${n(v)} TIDE`, unlinked: "已取消連結檔案。", kind: "類型已變更。" },
  plot: { title: "NFT 建築", by: (o: string) => `擁有者：${o}`, yours: "你的", place: "在這裡放置 NFT 建築", none: "你沒有空閒的 NFT 建築。請看 NFT 住宅。", open: "NFT 住宅" },
  errors: { session: "請重新登入。", username: "這個使用者名稱看起來不對。", taken: "這個 Crypto.com 檔案已連結到其他居民。", no_code: "請先取得新代碼。", not_linked: "請先連結 Crypto.com 檔案。", too_many: "這小時檢查太多次了。請稍後再試。", not_found: "找不到，可能已不存在。", nothing: "還沒有可領取的。", kind: "這件物品不能立在地塊上。", not_owner: "這不是你的地。", placed: "它已經在那裡了。", full: "這塊地沒有空間放它。", site: "這塊地上不能建造任何東西。", built: "這塊地上已有建築。", forbidden: "只有創始人能這麼做。", treasury_empty: "儲備金目前已空。", action: "沒有成功。", no_profile: "找不到這個 Crypto.com 檔案。請檢查使用者名稱。", no_match: "簡介中還沒有代碼。儲存檔案後再試。", cdc_down: "Crypto.com 沒有回應。請一分鐘後再試。", network: "無法連線到城市，請再試一次。" } as Record<NftError, string>,
};
const id: NftStrings = {
  n, title: "Rumah NFT", short: "Rumah NFT",
  intro: "Punya rumah, vila, atau hotel dari koleksi AquaTerra di Crypto.com? Hubungkan profil NFT Crypto.com-mu dan setiap salinan yang kamu pegang masuk ke dunia: bangunan berdiri siap di petakmu dan menghasilkan TIDE, kendaraan dan perahu parkir di rumahmu, dekorasi berdiri di tamanmu.",
  copiesNote: "Setiap salinan dihitung sendiri: sepuluh salinan rumah adalah sepuluh rumah.",
  rules: (home: number, business: number, landmark: number, mult: number, days: number) => `Rumah menghasilkan ${home} TIDE per hari, usaha ${business}, landmark ${landmark}; barang satu-satunya ${mult}×. Penghasilan menunggu hingga ${days} hari.`,
  kinds: { home: "Rumah", business: "Usaha", landmark: "Landmark", vehicle: "Kendaraan", boat: "Perahu", decor: "Dekorasi", keepsake: "Kenang-kenangan" } as Record<NftKind, string>,
  kindsMany: { home: "Rumah", business: "Usaha", landmark: "Landmark", vehicle: "Kendaraan", boat: "Perahu", decor: "Dekorasi", keepsake: "Kenang-kenangan" } as Record<NftKind, string>,
  kindEmoji: en.kindEmoji,
  whatItDoes: { home: "Berdiri di petak sebagai rumahmu", business: "Berdiri di petak sebagai usahamu", landmark: "Berdiri di petak sebagai landmark", vehicle: "Parkir di rumahmu", boat: "Berlabuh di dermaga atau pantaimu", decor: "Berdiri di taman sebuah petak", keepsake: "Disimpan di koleksimu" } as Record<NftKind, string>,
  perDay: (v: number) => `${n(v)} TIDE per hari`, copies: (c: number) => (c === 1 ? "Satu-satunya" : `${c} salinan`), copyOf: (i: number, c: number) => `Salinan ${i} dari ${c}`, inWorld: (k: number) => `${k} di dunia`,
  link: { title: "Hubungkan profil NFT Crypto.com-mu", step1: "Nama pengguna NFT Crypto.com-mu (dari tautan profil, crypto.com/nft/profile/…)", placeholder: "nama pengguna", getCode: "Dapatkan kodeku", step2: (code: string) => `Taruh ${code} di mana saja di bio profil NFT Crypto.com-mu (Edit profile), simpan, lalu tekan Periksa.`, step3: "Kamu bisa menghapus kode dari bio setelahnya. Kode berlaku 30 menit.", check: "Periksa profilku", linked: (u: string) => `Terhubung ke profil Crypto.com @${u}`, refresh: "Periksa salinanku lagi", refreshNote: "Salinan baru muncul sendiri dalam 3 jam; tekan untuk memeriksa sekarang.", unlink: "Putuskan", unlinkSure: "Putuskan? Barang NFT-mu meninggalkan dunia sampai kamu menghubungkan lagi.", signIn: "Masuk untuk menghubungkan profilmu." },
  tabs: { mine: "NFT-ku", catalog: "Koleksi" } as Record<string, string>, mineEmpty: "Belum ada salinan koleksi di profil ini.",
  catalogNote: (items: number, copies: number) => `${n(items)} barang, ${n(copies)} salinan. Barang baru muncul sendiri di sini.`, search: "Cari di koleksi", all: "Semua", placeOn: "Taruh di…", onPlot: (a: string) => `Di ${a}`, inStore: "Di gudangmu", atHome: "Di rumahmu", remove: "Ambil kembali",
  pending: (v: number) => `Penghasilan menunggu: ${n(v)} TIDE`, collect: "Ambil", noPlots: "Beli petak dulu untuk menaruhnya.", plotBusy: "ada bangunan", plotTaken: "ada bangunan NFT", video: "Putar", onCdc: "Di Crypto.com", founder: en.founder,
  toast: { code: "Kodemu sudah siap.", linked: (u: string, k: number) => `Terhubung ke @${u}. ${k} salinan ditemukan.`, claimed: (k: number) => (k ? `${k} salinan baru ditemukan.` : "Sudah terbaru."), placed: "Sekarang sudah berdiri di dunia.", removed: "Kembali ke gudangmu.", collected: (v: number) => `${n(v)} TIDE diambil`, unlinked: "Profil diputuskan.", kind: "Jenis diubah." },
  plot: { title: "Bangunan NFT", by: (o: string) => `Pemilik: ${o}`, yours: "Milikmu", place: "Taruh bangunan NFT di sini", none: "Tidak ada bangunan NFT-mu yang kosong. Lihat Rumah NFT.", open: "Rumah NFT" },
  errors: { session: "Silakan masuk lagi.", username: "Nama pengguna itu sepertinya salah.", taken: "Profil Crypto.com itu terhubung ke warga lain.", no_code: "Dapatkan kode baru dulu.", not_linked: "Hubungkan profil Crypto.com-mu dulu.", too_many: "Terlalu banyak pemeriksaan jam ini. Coba lagi nanti.", not_found: "Tidak ditemukan, mungkin sudah hilang.", nothing: "Belum ada yang bisa diambil.", kind: "Barang ini tidak bisa berdiri di petak.", not_owner: "Itu bukan petakmu.", placed: "Sudah ada di sana.", full: "Petak ini tidak punya ruang untuknya.", site: "Tidak ada yang bisa dibangun di petak ini.", built: "Ada bangunan di petak ini.", forbidden: "Hanya Pendiri yang bisa melakukan itu.", treasury_empty: "Cadangan sedang kosong.", action: "Tidak berhasil.", no_profile: "Profil Crypto.com itu tidak ditemukan. Periksa nama penggunanya.", no_match: "Kode belum ada di bio-mu. Simpan profil dan coba lagi.", cdc_down: "Crypto.com tidak menjawab. Silakan coba lagi semenit lagi.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." } as Record<NftError, string>,
};
const fr: NftStrings = {
  n, title: "Maisons NFT", short: "Maisons NFT",
  intro: "Vous possédez une maison, une villa ou un hôtel de la collection AquaTerra sur Crypto.com ? Liez votre profil NFT Crypto.com et chaque exemplaire que vous détenez entre dans le monde : les bâtiments se dressent sur votre parcelle et rapportent des TIDE, véhicules et bateaux se garent chez vous, la décoration s'installe dans votre jardin.",
  copiesNote: "Chaque exemplaire compte à part : dix exemplaires d'une maison font dix maisons.",
  rules: (home: number, business: number, landmark: number, mult: number, days: number) => `Une maison rapporte ${home} TIDE par jour, un commerce ${business}, un monument ${landmark} ; un objet unique ${mult}×. Les revenus attendent jusqu'à ${days} jours.`,
  kinds: { home: "Maison", business: "Commerce", landmark: "Monument", vehicle: "Véhicule", boat: "Bateau", decor: "Décoration", keepsake: "Souvenir" } as Record<NftKind, string>,
  kindsMany: { home: "Maisons", business: "Commerces", landmark: "Monuments", vehicle: "Véhicules", boat: "Bateaux", decor: "Décoration", keepsake: "Souvenirs" } as Record<NftKind, string>,
  kindEmoji: en.kindEmoji,
  whatItDoes: { home: "Se dresse sur une parcelle comme votre maison", business: "Se dresse sur une parcelle comme votre commerce", landmark: "Se dresse sur une parcelle comme monument", vehicle: "Se gare chez vous", boat: "S'amarre à votre ponton ou rivage", decor: "S'installe dans le jardin d'une parcelle", keepsake: "Gardé dans votre collection" } as Record<NftKind, string>,
  perDay: (v: number) => `${n(v)} TIDE par jour`, copies: (c: number) => (c === 1 ? "Pièce unique" : `${c} exemplaires`), copyOf: (i: number, c: number) => `Exemplaire ${i} sur ${c}`, inWorld: (k: number) => `${k} dans le monde`,
  link: { title: "Lier votre profil NFT Crypto.com", step1: "Votre nom d'utilisateur NFT Crypto.com (dans le lien de votre profil, crypto.com/nft/profile/…)", placeholder: "nom d'utilisateur", getCode: "Obtenir mon code", step2: (code: string) => `Mettez ${code} n'importe où dans la bio de votre profil NFT Crypto.com (Edit profile), enregistrez, puis appuyez sur Vérifier.`, step3: "Vous pouvez retirer le code de votre bio juste après. Le code est valable 30 minutes.", check: "Vérifier mon profil", linked: (u: string) => `Lié au profil Crypto.com @${u}`, refresh: "Revérifier mes exemplaires", refreshNote: "Les nouveaux exemplaires apparaissent seuls sous 3 heures ; appuyez pour vérifier maintenant.", unlink: "Délier", unlinkSure: "Délier ? Vos objets NFT quittent le monde jusqu'à ce que vous les liiez à nouveau.", signIn: "Connectez-vous pour lier votre profil." },
  tabs: { mine: "Mes NFT", catalog: "Collection" } as Record<string, string>, mineEmpty: "Aucun exemplaire de la collection sur ce profil pour l'instant.",
  catalogNote: (items: number, copies: number) => `${n(items)} objets, ${n(copies)} exemplaires. Les nouveaux objets apparaissent ici tout seuls.`, search: "Chercher dans la collection", all: "Tout", placeOn: "Placer sur…", onPlot: (a: string) => `Sur ${a}`, inStore: "Dans votre réserve", atHome: "Chez vous", remove: "Reprendre",
  pending: (v: number) => `Revenus en attente : ${n(v)} TIDE`, collect: "Récupérer", noPlots: "Achetez d'abord une parcelle pour le placer.", plotBusy: "a un bâtiment", plotTaken: "a un bâtiment NFT", video: "Lire", onCdc: "Sur Crypto.com", founder: en.founder,
  toast: { code: "Votre code est prêt.", linked: (u: string, k: number) => `Lié à @${u}. ${k} exemplaire${k === 1 ? "" : "s"} trouvé${k === 1 ? "" : "s"}.`, claimed: (k: number) => (k ? `${k} nouvel${k === 1 ? "" : "s"} exemplaire${k === 1 ? "" : "s"} trouvé${k === 1 ? "" : "s"}.` : "À jour."), placed: "Il se dresse maintenant dans le monde.", removed: "De retour dans votre réserve.", collected: (v: number) => `${n(v)} TIDE récupérés`, unlinked: "Profil délié.", kind: "Type modifié." },
  plot: { title: "Bâtiment NFT", by: (o: string) => `Propriétaire : ${o}`, yours: "À vous", place: "Placer un bâtiment NFT ici", none: "Aucun de vos bâtiments NFT n'est libre. Voir Maisons NFT.", open: "Maisons NFT" },
  errors: { session: "Veuillez vous reconnecter.", username: "Ce nom d'utilisateur ne semble pas correct.", taken: "Ce profil Crypto.com est lié à un autre résident.", no_code: "Obtenez d'abord un nouveau code.", not_linked: "Liez d'abord votre profil Crypto.com.", too_many: "Trop de vérifications cette heure-ci. Réessayez plus tard.", not_found: "Introuvable, il a peut-être disparu.", nothing: "Rien à récupérer pour l'instant.", kind: "Cet objet ne peut pas se dresser sur une parcelle.", not_owner: "Ce n'est pas votre parcelle.", placed: "Il y est déjà.", full: "Cette parcelle n'a pas de place pour lui.", site: "Rien ne peut être construit sur cette parcelle.", built: "Un bâtiment se trouve sur cette parcelle.", forbidden: "Seul le Fondateur peut faire cela.", treasury_empty: "La Réserve est vide pour le moment.", action: "Cela n'a pas fonctionné.", no_profile: "Ce profil Crypto.com est introuvable. Vérifiez le nom d'utilisateur.", no_match: "Le code n'est pas encore dans votre bio. Enregistrez votre profil et réessayez.", cdc_down: "Crypto.com n'a pas répondu. Réessayez dans une minute.", network: "Pas de connexion à la ville. Veuillez réessayer." } as Record<NftError, string>,
};

const registry: Partial<Record<Language, NftStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const nftStrings = (lang: Language): NftStrings => registry[lang] ?? en;
