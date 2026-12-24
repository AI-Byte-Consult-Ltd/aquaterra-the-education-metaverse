import type { Language } from "@/i18n/translations";
import type { FreightError } from "./api";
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
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  span,
  title: "City Freight",
  short: "Freight",
  intro:
    "Bulk cargo across the world. Every day the districts post freight contracts: they need a load of one good and pay over the Reserve price. Ship from a district where you run a company or a farm. Trains and ferries are cheap but need a station or a harbour at both ends, so works beside the rails and the docks win.",
  tabs: { contracts: "Contracts", shipments: "Shipments" } as Record<string, string>,
  mode: { truck: "Truck", train: "Freight train", ferry: "Cargo ferry" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} tiles/h · ${rate}% of value per 100 tiles · up to ${n(max)} units`,
  needs: { truck: "roads, same land", train: "station at both ends", ferry: "harbour at both ends" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s: string) => `New contracts in ${s}`,
  moved: (u: number) => `${n(u)} units moved this week`,
  ship: "Ship",
  from: "From",
  by: "By",
  units: "Units",
  noOrigin: "You ship from districts where you run a company or a farm. Set one up in Industry or Farms first.",
  noRoute: "No line from here: no shared land, station or harbour.",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE on delivery · fee ${n(fee)} TIDE · ${h.toFixed(1)} h`,
  have: (u: number) => `you have ${n(u)}`,
  full: "Full",
  today: (k: number, max: number) => `${k}/${max} shipments today`,
  hubShare: (p: number) => `${p}% of a train or ferry fee goes to the owner of the station or harbour you ship from.`,
  shipments: "Your shipments",
  none: "No shipments yet.",
  arrives: (s: string) => `arrives in ${s}`,
  arrived: "arrived",
  paid: (v: number) => `paid ${n(v)} TIDE`,
  unload: "Unload & get paid",
  earned: (v: number) => `Freight profit: ${n(v)} TIDE`,
  signIn: "Sign in to ship",
  toast: {
    sent: (h: number, fee: number) => `On the way · ${h.toFixed(1)} h · fee ${n(fee)} TIDE`,
    delivered: (k: number, v: number) => `${k} shipment${k === 1 ? "" : "s"} delivered · ${n(v)} TIDE`,
  },
  errors: {
    session: "Please sign in again.",
    not_found: "That contract is gone.",
    mode: "That line does not run between these districts.",
    origin: "Pick a district where you run a company or a farm.",
    limit: "No more shipments today.",
    units: "How many units?",
    too_big: "Too big for one load of this kind.",
    full: "The contract does not need that many.",
    insufficient: "Not enough free TIDE for the fee.",
    nothing: "Not enough goods in your storehouse.",
    not_ready: "Nothing has arrived yet.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<FreightError, string>,
};

export type FreightStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: FreightStrings = {
  n, span, title: "Vận tải Thành phố", short: "Vận tải",
  intro: "Hàng khối đi khắp thế giới. Mỗi ngày các quận đăng hợp đồng vận tải: họ cần một lô hàng và trả cao hơn giá Dự trữ. Chở từ quận nơi bạn có công ty hoặc nông trại. Tàu hỏa và phà rẻ nhưng cần ga hoặc cảng ở cả hai đầu, nên xưởng cạnh đường ray và bến cảng có lợi thế.",
  tabs: { contracts: "Hợp đồng", shipments: "Chuyến hàng" },
  mode: { truck: "Xe tải", train: "Tàu hàng", ferry: "Phà chở hàng" }, emoji: en.emoji,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} ô/giờ · ${rate}% giá trị mỗi 100 ô · tối đa ${n(max)} đơn vị`,
  needs: { truck: "đường bộ, cùng vùng đất", train: "có ga ở cả hai đầu", ferry: "có cảng ở cả hai đầu" },
  bonus: (b: number) => `+${b}%`, filled: (f: number, u: number) => `${n(f)} / ${n(u)}`, hubs: en.hubs,
  newIn: (s: string) => `Hợp đồng mới sau ${s}`, moved: (u: number) => `${n(u)} đơn vị đã chở trong tuần này`,
  ship: "Gửi hàng", from: "Từ", by: "Bằng", units: "Số lượng",
  noOrigin: "Bạn gửi hàng từ quận có công ty hoặc nông trại của mình. Hãy lập một cái trong Công nghiệp hoặc Nông trại trước.",
  noRoute: "Không có tuyến từ đây: không chung vùng đất, ga hay cảng.",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE khi giao · phí ${n(fee)} TIDE · ${h.toFixed(1)} giờ`,
  have: (u: number) => `bạn có ${n(u)}`, full: "Đã đủ", today: (k: number, max: number) => `${k}/${max} chuyến hôm nay`,
  hubShare: (p: number) => `${p}% phí tàu hỏa hoặc phà thuộc về chủ ga hoặc cảng nơi bạn gửi hàng.`,
  shipments: "Chuyến hàng của bạn", none: "Chưa có chuyến hàng nào.", arrives: (s: string) => `tới sau ${s}`, arrived: "đã tới",
  paid: (v: number) => `đã trả ${n(v)} TIDE`, unload: "Dỡ hàng & nhận tiền", earned: (v: number) => `Lợi nhuận vận tải: ${n(v)} TIDE`, signIn: "Đăng nhập để gửi hàng",
  toast: { sent: (h: number, fee: number) => `Đang trên đường · ${h.toFixed(1)} giờ · phí ${n(fee)} TIDE`, delivered: (k: number, v: number) => `Đã giao ${k} chuyến · ${n(v)} TIDE` },
  errors: { session: "Vui lòng đăng nhập lại.", not_found: "Hợp đồng không còn nữa.", mode: "Tuyến này không chạy giữa hai quận này.", origin: "Chọn quận nơi bạn có công ty hoặc nông trại.", limit: "Hôm nay hết lượt gửi hàng.", units: "Bao nhiêu đơn vị?", too_big: "Quá lớn cho một chuyến loại này.", full: "Hợp đồng không cần nhiều như vậy.", insufficient: "Không đủ TIDE khả dụng để trả phí.", nothing: "Kho không đủ hàng.", not_ready: "Chưa có gì tới nơi.", treasury_empty: "Quỹ Dự trữ hiện đang trống.", action: "Không thực hiện được.", network: "Không kết nối được với thành phố. Vui lòng thử lại." },
};
const zh: FreightStrings = {
  n, span, title: "城市貨運", short: "貨運",
  intro: "大宗貨物跨越世界。各區每天發布貨運合約：他們需要一批某種貨物，並以高於儲備價的價格支付。從你經營公司或農場的區域發貨。火車和渡輪便宜，但兩端都需要車站或港口，所以靠近鐵路和碼頭的工廠更有優勢。",
  tabs: { contracts: "合約", shipments: "貨運單" },
  mode: { truck: "卡車", train: "貨運列車", ferry: "貨運渡輪" }, emoji: en.emoji,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} 格/小時 · 每 100 格收貨值的 ${rate}% · 最多 ${n(max)} 件`,
  needs: { truck: "公路，同一塊陸地", train: "兩端都有車站", ferry: "兩端都有港口" },
  bonus: (b: number) => `+${b}%`, filled: (f: number, u: number) => `${n(f)} / ${n(u)}`, hubs: en.hubs,
  newIn: (s: string) => `${s} 後有新合約`, moved: (u: number) => `本週已運送 ${n(u)} 件`,
  ship: "發貨", from: "從", by: "方式", units: "數量",
  noOrigin: "你只能從經營公司或農場的區域發貨。請先在產業或農場中設立一個。",
  noRoute: "這裡沒有路線：沒有共同陸地、車站或港口。",
  estimate: (pay: number, fee: number, h: number) => `交貨時約 ${pay.toFixed(1)} TIDE · 運費 ${n(fee)} TIDE · ${h.toFixed(1)} 小時`,
  have: (u: number) => `你有 ${n(u)}`, full: "已滿", today: (k: number, max: number) => `今日 ${k}/${max} 批`,
  hubShare: (p: number) => `火車或渡輪運費的 ${p}% 歸你發貨所在車站或港口的主人。`,
  shipments: "你的貨運單", none: "還沒有貨運單。", arrives: (s: string) => `${s} 後抵達`, arrived: "已抵達",
  paid: (v: number) => `已支付 ${n(v)} TIDE`, unload: "卸貨並收款", earned: (v: number) => `貨運利潤：${n(v)} TIDE`, signIn: "登入後發貨",
  toast: { sent: (h: number, fee: number) => `運送中 · ${h.toFixed(1)} 小時 · 運費 ${n(fee)} TIDE`, delivered: (k: number, v: number) => `已交付 ${k} 批 · ${n(v)} TIDE` },
  errors: { session: "請重新登入。", not_found: "這份合約已不存在。", mode: "這條路線不在這兩個區之間運行。", origin: "請選擇你經營公司或農場的區域。", limit: "今天不能再發貨了。", units: "要多少件？", too_big: "這種運輸一次裝不下。", full: "合約不需要那麼多。", insufficient: "可用 TIDE 不足以支付運費。", nothing: "倉庫裡的貨物不夠。", not_ready: "還沒有東西抵達。", treasury_empty: "儲備目前是空的。", action: "操作沒有成功。", network: "無法連線到城市，請再試一次。" },
};
const id: FreightStrings = {
  n, span, title: "Angkutan Kota", short: "Angkutan",
  intro: "Muatan besar melintasi dunia. Setiap hari distrik memasang kontrak angkutan: mereka butuh satu muatan barang dan membayar di atas harga Cadangan. Kirim dari distrik tempat kamu menjalankan perusahaan atau pertanian. Kereta dan feri murah tetapi butuh stasiun atau pelabuhan di kedua ujung, jadi pabrik dekat rel dan dermaga lebih unggul.",
  tabs: { contracts: "Kontrak", shipments: "Pengiriman" },
  mode: { truck: "Truk", train: "Kereta barang", ferry: "Feri kargo" }, emoji: en.emoji,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} petak/jam · ${rate}% nilai per 100 petak · hingga ${n(max)} unit`,
  needs: { truck: "jalan, daratan yang sama", train: "stasiun di kedua ujung", ferry: "pelabuhan di kedua ujung" },
  bonus: (b: number) => `+${b}%`, filled: (f: number, u: number) => `${n(f)} / ${n(u)}`, hubs: en.hubs,
  newIn: (s: string) => `Kontrak baru dalam ${s}`, moved: (u: number) => `${n(u)} unit diangkut minggu ini`,
  ship: "Kirim", from: "Dari", by: "Dengan", units: "Unit",
  noOrigin: "Kamu mengirim dari distrik tempat kamu menjalankan perusahaan atau pertanian. Dirikan satu di Industri atau Pertanian dulu.",
  noRoute: "Tidak ada jalur dari sini: tidak ada daratan, stasiun, atau pelabuhan bersama.",
  estimate: (pay: number, fee: number, h: number) => `≈ ${pay.toFixed(1)} TIDE saat tiba · biaya ${n(fee)} TIDE · ${h.toFixed(1)} jam`,
  have: (u: number) => `kamu punya ${n(u)}`, full: "Penuh", today: (k: number, max: number) => `${k}/${max} pengiriman hari ini`,
  hubShare: (p: number) => `${p}% biaya kereta atau feri masuk ke pemilik stasiun atau pelabuhan asal pengirimanmu.`,
  shipments: "Pengirimanmu", none: "Belum ada pengiriman.", arrives: (s: string) => `tiba dalam ${s}`, arrived: "sudah tiba",
  paid: (v: number) => `dibayar ${n(v)} TIDE`, unload: "Bongkar & terima bayaran", earned: (v: number) => `Laba angkutan: ${n(v)} TIDE`, signIn: "Masuk untuk mengirim",
  toast: { sent: (h: number, fee: number) => `Dalam perjalanan · ${h.toFixed(1)} jam · biaya ${n(fee)} TIDE`, delivered: (k: number, v: number) => `${k} pengiriman tiba · ${n(v)} TIDE` },
  errors: { session: "Silakan masuk lagi.", not_found: "Kontrak itu sudah tidak ada.", mode: "Jalur itu tidak beroperasi di antara distrik ini.", origin: "Pilih distrik tempat kamu menjalankan perusahaan atau pertanian.", limit: "Tidak ada pengiriman lagi hari ini.", units: "Berapa unit?", too_big: "Terlalu besar untuk satu muatan jenis ini.", full: "Kontrak tidak butuh sebanyak itu.", insufficient: "TIDE yang tersedia tidak cukup untuk biaya.", nothing: "Barang di gudang tidak cukup.", not_ready: "Belum ada yang tiba.", treasury_empty: "Cadangan sedang kosong.", action: "Tidak berhasil.", network: "Tidak ada koneksi ke kota. Silakan coba lagi." },
};

const fr: FreightStrings = {
  n,
  span,
  title: "Fret de la ville",
  short: "Fret",
  intro: "Des cargaisons en vrac à travers le monde. Chaque jour, les quartiers publient des contrats de fret : ils ont besoin d'un chargement d'une marchandise et paient plus que le prix de Réserve. Expédiez depuis un quartier où vous avez une entreprise ou une ferme. Trains et ferries sont bon marché mais exigent une gare ou un port aux deux bouts : les usines près des rails et des quais l'emportent.",
  tabs: { contracts: "Contrats", shipments: "Expéditions" },
  mode: { truck: "Camion", train: "Train de marchandises", ferry: "Cargo" },
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" },
  modeNote: (speed, rate, max) => `${n(speed)} cases/h · ${rate} % de la valeur par 100 cases · jusqu'à ${n(max)} unités`,
  needs: { truck: "routes, même terre", train: "gare aux deux bouts", ferry: "port aux deux bouts" },
  bonus: (b) => `+${b} %`,
  filled: (f, u) => `${n(f)} / ${n(u)}`,
  hubs: (st, pt) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s) => `Nouveaux contrats dans ${s}`,
  moved: (u) => `${n(u)} unités transportées cette semaine`,
  ship: "Expédier",
  from: "Depuis",
  by: "Par",
  units: "Unités",
  noOrigin: "Vous expédiez depuis les quartiers où vous avez une entreprise ou une ferme. Créez-en une d'abord dans Industrie ou Fermes.",
  noRoute: "Pas de ligne d'ici : ni terre commune, ni gare, ni port.",
  estimate: (pay, fee, h) => `≈ ${pay.toFixed(1)} TIDE à la livraison · frais ${n(fee)} TIDE · ${h.toFixed(1)} h`,
  have: (u) => `vous avez ${n(u)}`,
  full: "Complet",
  today: (k, max) => `${k}/${max} expéditions aujourd'hui`,
  hubShare: (p) => `${p} % des frais d'un train ou d'un ferry vont au propriétaire de la gare ou du port de départ.`,
  shipments: "Vos expéditions",
  none: "Pas encore d'expéditions.",
  arrives: (s) => `arrive dans ${s}`,
  arrived: "arrivée",
  paid: (v) => `payé ${n(v)} TIDE`,
  unload: "Décharger & être payé",
  earned: (v) => `Bénéfice du fret : ${n(v)} TIDE`,
  signIn: "Connectez-vous pour expédier",
  toast: {
    sent: (h, fee) => `En route · ${h.toFixed(1)} h · frais ${n(fee)} TIDE`,
    delivered: (k, v) => `${k} expédition${k === 1 ? "" : "s"} livrée${k === 1 ? "" : "s"} · ${n(v)} TIDE`,
  },
  errors: {
    session: "Veuillez vous reconnecter.",
    not_found: "Ce contrat n'existe plus.",
    mode: "Cette ligne ne relie pas ces quartiers.",
    origin: "Choisissez un quartier où vous avez une entreprise ou une ferme.",
    limit: "Plus d'expéditions pour aujourd'hui.",
    units: "Combien d'unités ?",
    too_big: "Trop gros pour un seul chargement de ce type.",
    full: "Le contrat n'en demande pas autant.",
    insufficient: "Pas assez de TIDE libres pour les frais.",
    nothing: "Pas assez de marchandises dans votre magasin.",
    not_ready: "Rien n'est encore arrivé.",
    treasury_empty: "La Réserve est vide pour le moment.",
    action: "Cela n'a pas marché.",
    network: "Pas de connexion à la ville. Veuillez réessayer.",
  },
};

const registry: Partial<Record<Language, FreightStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const freightStrings = (lang: Language): FreightStrings => registry[lang] ?? en;
