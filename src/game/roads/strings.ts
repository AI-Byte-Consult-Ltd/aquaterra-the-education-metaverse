import type { Language } from "@/i18n/translations";
import type { RoadsError } from "./api";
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
const pct = (v: number) => `${v.toLocaleString("en", { maximumFractionDigits: 1 })}%`;

const en = {
  tide,
  pct,
  title: "Roads",
  backToWorld: "Back to the world",
  intro:
    "Every road between two districts can be owned. The owner earns the fare of every car trip on it, after the travel tax. Roads wear out with time and traffic: keep yours in repair, or First Light Transit repairs it at your cost.",
  company: "First Light Transit",
  companyIntro: "The state transport company. It owns the roads nobody has bought, earns their tolls and does every repair.",
  companyBalance: "Company account",
  companyRoads: (k: number, sold: number) => `${n(k)} ${k === 1 ? "road" : "roads"} of its own, ${n(sold)} sold`,
  tolls: "Tolls received",
  repairsPaid: "Paid for repairs",
  sales: "Road sales",
  rulesTitle: "How roads work",
  rules: (l: Required<Record<string, number>>) => [
    `Price: ${tide(l.road_price_base)} plus ${tide(l.road_price_per_tile)} per tile of length. Bought with earned TIDE while you stand in one of its two districts, at most ${n(l.road_max_per_citizen)} per resident.`,
    `Every car trip: ${pct(l.travel_tax_pct)} travel tax to the State Treasury, the rest to the owner. You drive on your own road for the tax only.`,
    `Wear: ${pct(l.road_decay_day_pct)} a day and ${pct(l.road_wear_trip_pct)} a trip. A full repair from 0 to 100% costs ${pct(l.road_repair_full_pct)} of the price, less in proportion.`,
    `Below ${pct(l.road_full_income_pct)} the owner gets a smaller share of each fare, the rest goes to First Light Transit.`,
    `Below ${pct(l.road_auto_repair_pct)} First Light Transit repairs the road at the owner's cost. If the owner cannot pay, the road returns to the state and the owner gets ${pct(l.road_takeover_refund_pct)} of the price minus the repair.`,
    "These numbers are laws of the Council.",
  ],
  roadsHere: "Roads of this district",
  yoursShort: "you",
  allRoads: "All roads and the rules →",
  mine: "My roads",
  all: "All roads",
  noMine: "You own no road yet.",
  filterForSale: "For sale only",
  length: (d: number) => `${n(d)} tiles`,
  condition: "Condition",
  owner: "Owner",
  stateOwned: "First Light Transit",
  price: "Price",
  tripsRevenue: (trips: number, rev: number) => `${n(trips)} trips · earned ${tide(rev)}`,
  buy: (p: number) => `Buy for ${tide(p)}`,
  buyHere: "Stand in one of its districts to buy it",
  priceAway: (p: number) => `For sale: ${tide(p)}. Travel to one of its districts to buy it.`,
  bought: (name: string) => `${name} is yours`,
  repair: (c: number) => `Repair to 100% for ${tide(c)}`,
  repaired: (c: number) => `Repaired for ${tide(c)}`,
  fullRepair: "In full repair",
  worn: "Worn: you get a smaller share of each fare",
  critical: "Near the repair line",
  spendable: (v: number) => `You can spend ${tide(v)} on roads.`,
  signIn: "Sign in to buy a road.",
  errors: {
    session: "Your session has ended. Please sign in again.",
    not_found: "This road does not exist.",
    taken: "Someone already owns this road.",
    not_here: "Go to one of the road's two districts to buy it.",
    road_limit: "You own the most roads one resident can hold.",
    insufficient: "Not enough earned Tide for this.",
    not_owner: "This is not your road.",
    repaired: "This road needs no repair.",
    amount: "Enter a valid number.",
    action: "Unknown request.",
    network: "Connection problem. Check your internet and try again.",
  } satisfies Record<RoadsError, string>,
};

export type RoadsStrings = typeof en;

/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const roadRules = (L: (l: Required<Record<string, number>>) => string[]) => L;
const vi: RoadsStrings = {
  tide, pct, title: "Đường bộ", backToWorld: "Quay về thế giới",
  intro: "Mỗi con đường giữa hai quận đều có thể sở hữu. Chủ đường nhận tiền vé mỗi chuyến ô tô chạy trên đó, sau thuế đi lại. Đường xuống cấp theo thời gian và lưu lượng: hãy giữ đường của bạn tốt, nếu không First Light Transit sẽ sửa và bạn chịu chi phí.",
  company: "First Light Transit", companyIntro: "Công ty giao thông nhà nước. Công ty sở hữu những con đường chưa ai mua, thu phí của chúng và thực hiện mọi việc sửa chữa.",
  companyBalance: "Tài khoản công ty", companyRoads: (k: number, sold: number) => `${n(k)} con đường của riêng công ty, đã bán ${n(sold)}`,
  tolls: "Phí đường đã thu", repairsPaid: "Đã chi sửa chữa", sales: "Bán đường", rulesTitle: "Đường bộ hoạt động thế nào",
  rules: roadRules((l) => [
    `Giá: ${tide(l.road_price_base)} cộng ${tide(l.road_price_per_tile)} cho mỗi ô chiều dài. Mua bằng TIDE kiếm được khi bạn đứng ở một trong hai quận của nó, tối đa ${n(l.road_max_per_citizen)} con đường mỗi cư dân.`,
    `Mỗi chuyến ô tô: ${pct(l.travel_tax_pct)} thuế đi lại vào Ngân khố Nhà nước, phần còn lại cho chủ đường. Đi trên đường của mình bạn chỉ trả thuế.`,
    `Hao mòn: ${pct(l.road_decay_day_pct)} mỗi ngày và ${pct(l.road_wear_trip_pct)} mỗi chuyến. Sửa toàn bộ từ 0 đến 100% tốn ${pct(l.road_repair_full_pct)} giá đường, ít hơn theo tỷ lệ.`,
    `Dưới ${pct(l.road_full_income_pct)} chủ đường nhận phần nhỏ hơn của mỗi vé, phần còn lại thuộc First Light Transit.`,
    `Dưới ${pct(l.road_auto_repair_pct)} First Light Transit sửa đường và chủ đường chịu chi phí. Nếu chủ không trả được, đường trở về nhà nước và chủ nhận ${pct(l.road_takeover_refund_pct)} giá trừ chi phí sửa.`,
    "Các con số này là luật của Hội đồng.",
  ]),
  roadsHere: "Đường của quận này", yoursShort: "bạn", allRoads: "Mọi con đường và luật lệ →", mine: "Đường của tôi", all: "Tất cả đường",
  noMine: "Bạn chưa sở hữu con đường nào.", filterForSale: "Chỉ đường đang bán", length: (d: number) => `${n(d)} ô`, condition: "Tình trạng",
  owner: "Chủ sở hữu", stateOwned: "First Light Transit", price: "Giá", tripsRevenue: (trips: number, rev: number) => `${n(trips)} chuyến · đã thu ${tide(rev)}`,
  buy: (p: number) => `Mua với ${tide(p)}`, buyHere: "Đứng ở một trong hai quận của nó để mua",
  priceAway: (p: number) => `Đang bán: ${tide(p)}. Đi tới một trong hai quận của nó để mua.`, bought: (name: string) => `${name} giờ là của bạn`,
  repair: (c: number) => `Sửa lên 100% với ${tide(c)}`, repaired: (c: number) => `Đã sửa với ${tide(c)}`, fullRepair: "Đang tốt hoàn toàn",
  worn: "Đã mòn: bạn nhận phần nhỏ hơn của mỗi vé", critical: "Gần mức phải sửa", spendable: (v: number) => `Bạn có thể chi ${tide(v)} cho đường.`, signIn: "Đăng nhập để mua đường.",
  errors: { session: "Phiên đã hết hạn. Vui lòng đăng nhập lại.", not_found: "Con đường này không tồn tại.", taken: "Đã có người sở hữu con đường này.", not_here: "Hãy tới một trong hai quận của con đường để mua.", road_limit: "Bạn đã sở hữu số đường tối đa một cư dân được giữ.", insufficient: "Không đủ Tide kiếm được cho việc này.", not_owner: "Đây không phải đường của bạn.", repaired: "Con đường này không cần sửa.", amount: "Nhập một số hợp lệ.", action: "Yêu cầu không xác định.", network: "Lỗi kết nối. Kiểm tra internet và thử lại." },
};
const zh: RoadsStrings = {
  tide, pct, title: "道路", backToWorld: "返回世界",
  intro: "兩區之間的每條道路都可以擁有。路主扣除旅行稅後，可賺取路上每趟汽車行程的車資。道路會隨時間和交通磨損：保持你的道路良好，否則初光交通會修理並由你負擔費用。",
  company: "初光交通", companyIntro: "國營交通公司。它擁有沒人買下的道路、收取它們的通行費，並負責所有維修。",
  companyBalance: "公司帳戶", companyRoads: (k: number, sold: number) => `自有 ${n(k)} 條道路，已售出 ${n(sold)} 條`,
  tolls: "已收通行費", repairsPaid: "已付維修費", sales: "道路銷售", rulesTitle: "道路怎麼運作",
  rules: roadRules((l) => [
    `價格：${tide(l.road_price_base)}，每格長度再加 ${tide(l.road_price_per_tile)}。必須站在道路兩端其中一個區內，用賺到的 TIDE 購買，每位居民最多 ${n(l.road_max_per_citizen)} 條。`,
    `每趟汽車行程：${pct(l.travel_tax_pct)} 旅行稅歸國庫，其餘歸路主。在自己的路上行駛只需付稅。`,
    `磨損：每天 ${pct(l.road_decay_day_pct)}，每趟 ${pct(l.road_wear_trip_pct)}。從 0 修到 100% 需花道路價格的 ${pct(l.road_repair_full_pct)}，少修則按比例。`,
    `低於 ${pct(l.road_full_income_pct)} 時，路主每筆車資分得較少，其餘歸初光交通。`,
    `低於 ${pct(l.road_auto_repair_pct)} 時，初光交通會修路並由路主負擔費用。路主付不出時，道路歸還國家，路主獲得價格的 ${pct(l.road_takeover_refund_pct)} 減去維修費。`,
    "這些數字是議會的法律。",
  ]),
  roadsHere: "本區的道路", yoursShort: "你", allRoads: "所有道路與規則 →", mine: "我的道路", all: "所有道路",
  noMine: "你還沒有道路。", filterForSale: "只看出售中", length: (d: number) => `${n(d)} 格`, condition: "狀況",
  owner: "路主", stateOwned: "初光交通", price: "價格", tripsRevenue: (trips: number, rev: number) => `${n(trips)} 趟 · 已賺 ${tide(rev)}`,
  buy: (p: number) => `以 ${tide(p)} 購買`, buyHere: "站在它的其中一個區內才能購買",
  priceAway: (p: number) => `出售中：${tide(p)}。前往它的其中一個區購買。`, bought: (name: string) => `${name} 是你的了`,
  repair: (c: number) => `花 ${tide(c)} 修到 100%`, repaired: (c: number) => `已花 ${tide(c)} 維修`, fullRepair: "狀況完好",
  worn: "已磨損：你每筆車資分得較少", critical: "接近維修線", spendable: (v: number) => `你可以花 ${tide(v)} 購買道路。`, signIn: "登入後購買道路。",
  errors: { session: "登入已過期，請重新登入。", not_found: "這條道路不存在。", taken: "已經有人擁有這條道路。", not_here: "請前往道路兩端其中一個區購買。", road_limit: "你擁有的道路已達每位居民上限。", insufficient: "賺到的 Tide 不足。", not_owner: "這不是你的道路。", repaired: "這條道路不需要維修。", amount: "請輸入有效數字。", action: "未知的請求。", network: "連線有問題。請檢查網路後再試。" },
};
const id: RoadsStrings = {
  tide, pct, title: "Jalan", backToWorld: "Kembali ke dunia",
  intro: "Setiap jalan antara dua distrik bisa dimiliki. Pemilik mendapat ongkos setiap perjalanan mobil di atasnya, setelah pajak perjalanan. Jalan aus seiring waktu dan lalu lintas: rawat jalanmu, atau First Light Transit memperbaikinya dengan biayamu.",
  company: "First Light Transit", companyIntro: "Perusahaan transportasi negara. Ia memiliki jalan yang belum dibeli siapa pun, memungut tolnya, dan melakukan semua perbaikan.",
  companyBalance: "Rekening perusahaan", companyRoads: (k: number, sold: number) => `${n(k)} jalan milik sendiri, ${n(sold)} terjual`,
  tolls: "Tol diterima", repairsPaid: "Dibayar untuk perbaikan", sales: "Penjualan jalan", rulesTitle: "Cara kerja jalan",
  rules: roadRules((l) => [
    `Harga: ${tide(l.road_price_base)} ditambah ${tide(l.road_price_per_tile)} per petak panjang. Dibeli dengan TIDE hasil usaha saat kamu berada di salah satu dari dua distriknya, maksimal ${n(l.road_max_per_citizen)} per warga.`,
    `Setiap perjalanan mobil: pajak perjalanan ${pct(l.travel_tax_pct)} ke Kas Negara, sisanya ke pemilik. Di jalanmu sendiri kamu hanya membayar pajak.`,
    `Keausan: ${pct(l.road_decay_day_pct)} per hari dan ${pct(l.road_wear_trip_pct)} per perjalanan. Perbaikan penuh dari 0 ke 100% biayanya ${pct(l.road_repair_full_pct)} dari harga, lebih sedikit sebanding.`,
    `Di bawah ${pct(l.road_full_income_pct)} pemilik mendapat bagian lebih kecil dari setiap ongkos, sisanya ke First Light Transit.`,
    `Di bawah ${pct(l.road_auto_repair_pct)} First Light Transit memperbaiki jalan dengan biaya pemilik. Jika pemilik tidak bisa membayar, jalan kembali ke negara dan pemilik mendapat ${pct(l.road_takeover_refund_pct)} dari harga dikurangi biaya perbaikan.`,
    "Angka-angka ini adalah hukum Dewan.",
  ]),
  roadsHere: "Jalan di distrik ini", yoursShort: "kamu", allRoads: "Semua jalan dan aturannya →", mine: "Jalanku", all: "Semua jalan",
  noMine: "Kamu belum memiliki jalan.", filterForSale: "Hanya yang dijual", length: (d: number) => `${n(d)} petak`, condition: "Kondisi",
  owner: "Pemilik", stateOwned: "First Light Transit", price: "Harga", tripsRevenue: (trips: number, rev: number) => `${n(trips)} perjalanan · menghasilkan ${tide(rev)}`,
  buy: (p: number) => `Beli seharga ${tide(p)}`, buyHere: "Berada di salah satu distriknya untuk membeli",
  priceAway: (p: number) => `Dijual: ${tide(p)}. Pergi ke salah satu distriknya untuk membeli.`, bought: (name: string) => `${name} milikmu`,
  repair: (c: number) => `Perbaiki ke 100% seharga ${tide(c)}`, repaired: (c: number) => `Diperbaiki seharga ${tide(c)}`, fullRepair: "Kondisi prima",
  worn: "Aus: kamu mendapat bagian lebih kecil dari setiap ongkos", critical: "Mendekati batas perbaikan", spendable: (v: number) => `Kamu bisa menghabiskan ${tide(v)} untuk jalan.`, signIn: "Masuk untuk membeli jalan.",
  errors: { session: "Sesimu telah berakhir. Silakan masuk lagi.", not_found: "Jalan ini tidak ada.", taken: "Jalan ini sudah dimiliki orang lain.", not_here: "Pergi ke salah satu dari dua distrik jalan ini untuk membelinya.", road_limit: "Kamu sudah memiliki jumlah jalan maksimal per warga.", insufficient: "Tide hasil usaha tidak cukup.", not_owner: "Ini bukan jalanmu.", repaired: "Jalan ini tidak perlu diperbaiki.", amount: "Masukkan angka yang valid.", action: "Permintaan tidak dikenal.", network: "Masalah koneksi. Periksa internet dan coba lagi." },
};

const fr: RoadsStrings = {
  tide,
  pct,
  title: "Routes",
  backToWorld: "Retour au monde",
  intro: "Chaque route entre deux quartiers peut être possédée. Le propriétaire touche le prix de chaque trajet en voiture, après la taxe de voyage. Les routes s'usent avec le temps et le trafic : entretenez la vôtre, sinon First Light Transit la répare à vos frais.",
  company: "First Light Transit",
  companyIntro: "La compagnie publique de transport. Elle possède les routes que personne n'a achetées, touche leurs péages et fait toutes les réparations.",
  companyBalance: "Compte de la compagnie",
  companyRoads: (k, sold) => `${n(k)} ${k === 1 ? "route" : "routes"} à elle, ${n(sold)} vendues`,
  tolls: "Péages reçus",
  repairsPaid: "Payé en réparations",
  sales: "Ventes de routes",
  rulesTitle: "Comment fonctionnent les routes",
  rules: (l) => [
    `Prix : ${tide(l.road_price_base)} plus ${tide(l.road_price_per_tile)} par case de longueur. Achetée avec des TIDE gagnés quand vous êtes dans l'un de ses deux quartiers, au plus ${n(l.road_max_per_citizen)} par résident.`,
    `Chaque trajet en voiture : ${pct(l.travel_tax_pct)} de taxe de voyage au Trésor public, le reste au propriétaire. Sur votre propre route, vous ne payez que la taxe.`,
    `Usure : ${pct(l.road_decay_day_pct)} par jour et ${pct(l.road_wear_trip_pct)} par trajet. Une réparation complète de 0 à 100 % coûte ${pct(l.road_repair_full_pct)} du prix, moins au prorata.`,
    `Sous ${pct(l.road_full_income_pct)}, le propriétaire touche une part plus petite de chaque trajet, le reste va à First Light Transit.`,
    `Sous ${pct(l.road_auto_repair_pct)}, First Light Transit répare la route aux frais du propriétaire. S'il ne peut pas payer, la route revient à l'État et le propriétaire reçoit ${pct(l.road_takeover_refund_pct)} du prix moins la réparation.`,
    "Ces chiffres sont des lois du Conseil.",
  ],
  roadsHere: "Routes de ce quartier",
  yoursShort: "vous",
  allRoads: "Toutes les routes et les règles →",
  mine: "Mes routes",
  all: "Toutes les routes",
  noMine: "Vous ne possédez encore aucune route.",
  filterForSale: "À vendre uniquement",
  length: (d) => `${n(d)} cases`,
  condition: "État",
  owner: "Propriétaire",
  stateOwned: "First Light Transit",
  price: "Prix",
  tripsRevenue: (trips, rev) => `${n(trips)} trajets · gagné ${tide(rev)}`,
  buy: (p) => `Acheter pour ${tide(p)}`,
  buyHere: "Placez-vous dans l'un de ses quartiers pour l'acheter",
  priceAway: (p) => `À vendre : ${tide(p)}. Allez dans l'un de ses quartiers pour l'acheter.`,
  bought: (name) => `${name} est à vous`,
  repair: (c) => `Réparer à 100 % pour ${tide(c)}`,
  repaired: (c) => `Réparée pour ${tide(c)}`,
  fullRepair: "En parfait état",
  worn: "Usée : vous touchez une part plus petite de chaque trajet",
  critical: "Proche du seuil de réparation",
  spendable: (v) => `Vous pouvez dépenser ${tide(v)} en routes.`,
  signIn: "Connectez-vous pour acheter une route.",
  errors: {
    session: "Votre session a expiré. Veuillez vous reconnecter.",
    not_found: "Cette route n'existe pas.",
    taken: "Quelqu'un possède déjà cette route.",
    not_here: "Allez dans l'un des deux quartiers de la route pour l'acheter.",
    road_limit: "Vous possédez le maximum de routes autorisé par résident.",
    insufficient: "Pas assez de Tide gagnés pour cela.",
    not_owner: "Ce n'est pas votre route.",
    repaired: "Cette route n'a pas besoin de réparation.",
    amount: "Saisissez un nombre valide.",
    action: "Demande inconnue.",
    network: "Problème de connexion. Vérifiez votre internet et réessayez.",
  },
};

const registry: Partial<Record<Language, RoadsStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const roadsStrings = (lang: Language): RoadsStrings => registry[lang] ?? en;
