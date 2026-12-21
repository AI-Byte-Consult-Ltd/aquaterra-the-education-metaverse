import type { Language } from "@/i18n/translations";
import type { Tier } from "./grid";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

const en = {
  title: "Rainbowland",
  intro:
    "The continent of the old LAND, on the founder map of Rainbowland. Every cell is one LAND NFT at its own coordinates. A cell waits until its LAND comes home through the Heritage Port; then it becomes a plot at the same address, glowing in its tier colour. Rainbowland grows exactly as its owners return.",
  stats: (claimed: number, total: number) => [
    { k: "LAND on the grid", v: n(total) },
    { k: "Came home", v: n(claimed) },
    { k: "Still to come home", v: n(total - claimed) },
  ],
  search: "LAND (x, y) or token number",
  find: "Find",
  notFound: "No such LAND on the grid.",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Whole continent",
  hint: "Drag to move, pinch or scroll to zoom, tap a cell.",
  loading: "Raising Rainbowland…",
  cell: "Cell",
  token: (t: number) => `Token #${n(t)}`,
  zone: "Zone",
  rarity: "Rarity",
  rarityUnknown: "not read yet",
  tier: "Tier",
  plotSize: (k: number) => `${k} ${k === 1 ? "cell" : "cells"} of land`,
  plotValue: (p: number) => `${tide(p)} value, earns like a bought plot`,
  subsoil: (pct: number) => (pct > 0 ? `+${pct}% subsoil bonus (for mining of the elements)` : "no subsoil bonus"),
  mist: "This LAND has not come home yet.",
  owned: (who: string) => `Came home, held by ${who}`,
  mine: "This plot is yours.",
  swap: "Swap this LAND in the Heritage Port",
  swapNote: (fee: number | null) =>
    `Hold this LAND? Link your wallet in the Heritage Port and swap it${fee ? ` (fee ${tide(fee)})` : ""}. The plot appears here at the same coordinates.`,
  tiers: "Tiers",
  tierNames: { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary", cyber: "Cyber" } satisfies Record<Tier, string>,
  tierLine: (tiles: number, price: number, pct: number) => `${tiles} ${tiles === 1 ? "cell" : "cells"} · ${tide(price)}${pct ? ` · +${pct}% subsoil` : ""}`,
  tierNote:
    "The tier comes from the rarity written in the LAND itself: Diamond, Mythical and the heaviest elements are Legendary; superheavy elements, gold, platinum and royal gems are Epic; radioactive elements and gems are Rare; about half the land is Common. Cyber land glows neon.",
  zones: "Zones",
  zonesNote: "The districts of the founder map of Rainbowland. The LAND tokens fill its northern rows; the south waits for the land still to come.",
  openWater: "Open water",
  noToken: "No LAND token sits on this cell yet. It is part of the Rainbowland map; the minted LAND fills the northern rows, and this land opens when its tokens come.",
  toPrism: "Prism Hills, the Polygon LAND next door",
  getThere: "Getting there",
  getThereNote: (harbour: string | null) =>
    `Rainbowland lies across the ocean. The Rainbow Bridge carries a road and a railway from First Light City to Rainbowland Station${harbour ? `; the ferry sails from ${harbour} to Rainbow Harbour` : ""}.`,
  youAreIn: (d: string) => `You are in ${d}.`,
  inRainbowland: "You are in Rainbowland.",
  noRoute: "No way from here yet.",
  modes: { walk: "Walk", car: "Car", train: "Train", ferry: "Ferry", plane: "Plane" } as Record<string, string>,
  overBridge: (mode: string) => `${mode} over the Rainbow Bridge`,
  fare: (v: number) => tide(v),
  noFare: "Not enough Tide for the fare.",
  signIn: "Sign in to travel",
  arrived: (fare: number) => `Welcome to Rainbowland. Fare ${tide(fare)}.`,
  backHome: (fare: number) => `Back in First Light City. Fare ${tide(fare)}.`,
  bridgeLabel: "Rainbow Bridge → First Light City",
  harbour: "Rainbow Harbour",
  station: "Rainbowland Station",
  errors: {
    session: "Please sign in again.",
    token: "No such LAND on the grid.",
    action: "Something went wrong.",
    network: "Rainbowland is not answering right now. Try again in a moment.",
    not_owner: "This plot is not yours any more.",
    built: "Something is built on this plot. Sell the building first in the Realty agency.",
    taken: "Someone just took that plot. Roll another one.",
    insufficient: "Not enough Tide for the extra payment.",
    plot: "Roll a plot first.",
    pledged: "This plot is pledged for a loan.",
    auction: "This plot is up for auction.",
    field: "This plot is a farm field. Harvest and clear it first.",
  },
  tradeTitle: "Sell or exchange",
  sellTitle: "Sell to the State Treasury",
  sellText: (v: number) => `The plot goes to the State Treasury, you get ${tide(v)} on your balance (Heritage Tide: buys land, cannot be sent).`,
  sellButton: (v: number) => `Sell for ${tide(v)}`,
  sellConfirm: (v: number) => `Sell this plot to the State Treasury for ${tide(v)}? This cannot be undone.`,
  sold: (v: number) => `Sold. ${tide(v)} is on your balance.`,
  exchangeTitle: "Exchange for a plot on the main continent",
  exchangeText: (fee: number) => `A random free plot, away from First Light City. You pay ${tide(fee)} plus the difference if the new plot is worth more.`,
  centre: "Also pick from First Light City",
  offer: (address: string, district: string) => `${address}, ${district}`,
  offerValue: (price: number, tiles: number) => `${tide(price)} value · ${tiles} ${tiles === 1 ? "cell" : "cells"}`,
  extra: (v: number, duty: number) => `Extra to pay: ${tide(v)}${duty > 0 ? ` + ${tide(duty)} deal duty` : ""}`,
  reroll: "Another plot",
  exchangeButton: (v: number) => `Exchange (pay ${tide(v)})`,
  exchangeConfirm: (address: string, v: number) => `Exchange this plot for ${address} and pay ${tide(v)}? This cannot be undone.`,
  exchanged: (address: string) => `Done. ${address} is yours.`,
  noOffer: "No free plot on the main continent right now.",
};

export type RainbowStrings = typeof en;

const prismEn = {
  title: "Prism Hills",
  intro:
    "The continent of the LAND on Polygon, beside Rainbowland: rolling hills and a ragged harbour, no houses. Every cell is one LAND NFT. A cell stays wild hillside until its LAND comes home through the Heritage Port; then it becomes a small plot of 1 to 3 cells at the same address.",
  stats: (claimed: number, total: number) => [
    { k: "LAND on the grid", v: n(total) },
    { k: "Came home", v: n(claimed) },
    { k: "Still wild", v: n(total - claimed) },
  ],
  search: "Parcel (x, y) or token number",
  find: "Find",
  notFound: "No such parcel on the grid.",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Whole continent",
  hint: "Drag to move, pinch or scroll to zoom, tap a cell.",
  loading: "Raising Prism Hills…",
  cell: "Cell",
  token: (t: number) => `Token #${n(t)}`,
  plotSize: (k: number) => `${k} ${k === 1 ? "cell" : "cells"} of land`,
  plotValue: (p: number) => `${tide(p)} value, earns like a bought plot`,
  mist: "Wild hillside: this LAND has not come home yet.",
  owned: (who: string) => `Came home, held by ${who}`,
  mine: "This plot is yours.",
  swap: "Swap this LAND in the Heritage Port",
  swapNote: (fee: number | null) =>
    `Hold this LAND on Polygon? Link your wallet in the Heritage Port and swap it${fee ? ` (fee ${tide(fee)})` : ""}. The plot appears here at the same address.`,
  sizes: "Plot sizes",
  sizeLine: (k: number, price: number) => `${k} ${k === 1 ? "cell" : "cells"} · ${tide(price)}`,
  sizeNote: "The size is fixed by the token number: about six in ten plots are one cell, three in ten two cells, one in ten three cells.",
  getThere: "Getting there",
  getThereNote: "Prism Hills lies beside Rainbowland. The ferry sails from Rainbow Harbour to Prism Harbour, and the Prism Causeway carries a road and a railway from Rainbowland Station.",
  youAreIn: (d: string) => `You are in ${d}.`,
  inPrism: "You are in Prism Hills.",
  noRoute: "No way from here yet.",
  modes: en.modes,
  fare: (v: number) => tide(v),
  noFare: "Not enough Tide for the fare.",
  signIn: "Sign in to travel",
  arrived: (fare: number) => `Welcome to Prism Hills. Fare ${tide(fare)}.`,
  backHome: (fare: number) => `Back in First Light City. Fare ${tide(fare)}.`,
  harbour: "Prism Harbour",
  station: "Prism Hills Station",
  causeway: "Prism Causeway → Rainbowland",
  toRainbowland: "Rainbowland",
  errors: en.errors,
};
export type PrismStrings = typeof prismEn;

const rainLang = (L: {
  title: string; intro: string; landGrid: string; cameHome: string; toCome: string; search: string; find: string; notFound: string; zoomIn: string; zoomOut: string; fit: string; hint: string; loading: string; cell: string;
  token: string; zone: string; rarity: string; rarityUnknown: string; tier: string; cells: (k: number) => string; valueEarns: string; subsoilOn: (p: number) => string; subsoilOff: string; mist: string; heldBy: string; mine: string; swap: string;
  swapNote: (fee: string) => string; feeWord: string; tiers: string; tierNames: Record<Tier, string>; subsoil: string; tierNote: string; zones: string; zonesNote: string; openWater: string; noToken: string; toPrism: string; getThere: string;
  getThereNote: (harbour: string | null) => string; youAreIn: (d: string) => string; inRainbowland: string; noRoute: string; modes: Record<string, string>; overBridge: (m: string) => string; noFare: string; signIn: string;
  arrived: string; backHome: string; fareWord: string; bridgeLabel: string; harbour: string; station: string; errors: RainbowStrings["errors"]; tradeTitle: string; sellTitle: string; sellText: (v: string) => string; sellButton: (v: string) => string;
  sellConfirm: (v: string) => string; sold: (v: string) => string; exchangeTitle: string; exchangeText: (fee: string) => string; centre: string; valueWord: string; extra: (v: string, duty: string | null) => string; reroll: string;
  exchangeButton: (v: string) => string; exchangeConfirm: (a: string, v: string) => string; exchanged: (a: string) => string; noOffer: string;
}): RainbowStrings => ({
  title: L.title, intro: L.intro,
  stats: (claimed: number, total: number) => [{ k: L.landGrid, v: n(total) }, { k: L.cameHome, v: n(claimed) }, { k: L.toCome, v: n(total - claimed) }],
  search: L.search, find: L.find, notFound: L.notFound, zoomIn: L.zoomIn, zoomOut: L.zoomOut, fit: L.fit, hint: L.hint, loading: L.loading, cell: L.cell,
  token: (t: number) => `${L.token} #${n(t)}`, zone: L.zone, rarity: L.rarity, rarityUnknown: L.rarityUnknown, tier: L.tier, plotSize: L.cells,
  plotValue: (p: number) => `${tide(p)} ${L.valueEarns}`, subsoil: (pct: number) => (pct > 0 ? L.subsoilOn(pct) : L.subsoilOff), mist: L.mist, owned: (who: string) => `${L.heldBy} ${who}`, mine: L.mine, swap: L.swap,
  swapNote: (fee: number | null) => L.swapNote(fee ? ` (${L.feeWord} ${tide(fee)})` : ""), tiers: L.tiers, tierNames: L.tierNames,
  tierLine: (tiles: number, price: number, pct: number) => `${L.cells(tiles)} · ${tide(price)}${pct ? ` · +${pct}% ${L.subsoil}` : ""}`,
  tierNote: L.tierNote, zones: L.zones, zonesNote: L.zonesNote, openWater: L.openWater, noToken: L.noToken, toPrism: L.toPrism, getThere: L.getThere, getThereNote: L.getThereNote,
  youAreIn: L.youAreIn, inRainbowland: L.inRainbowland, noRoute: L.noRoute, modes: L.modes, overBridge: L.overBridge, fare: (v: number) => tide(v), noFare: L.noFare, signIn: L.signIn,
  arrived: (fare: number) => `${L.arrived} ${L.fareWord} ${tide(fare)}.`, backHome: (fare: number) => `${L.backHome} ${L.fareWord} ${tide(fare)}.`, bridgeLabel: L.bridgeLabel, harbour: L.harbour, station: L.station, errors: L.errors,
  tradeTitle: L.tradeTitle, sellTitle: L.sellTitle, sellText: (v: number) => L.sellText(tide(v)), sellButton: (v: number) => L.sellButton(tide(v)), sellConfirm: (v: number) => L.sellConfirm(tide(v)), sold: (v: number) => L.sold(tide(v)),
  exchangeTitle: L.exchangeTitle, exchangeText: (fee: number) => L.exchangeText(tide(fee)), centre: L.centre, offer: (address: string, district: string) => `${address}, ${district}`,
  offerValue: (price: number, tiles: number) => `${tide(price)} ${L.valueWord} · ${L.cells(tiles)}`, extra: (v: number, duty: number) => L.extra(tide(v), duty > 0 ? tide(duty) : null), reroll: L.reroll,
  exchangeButton: (v: number) => L.exchangeButton(tide(v)), exchangeConfirm: (a: string, v: number) => L.exchangeConfirm(a, tide(v)), exchanged: L.exchanged, noOffer: L.noOffer,
});
const prismLang = (r: RainbowStrings, L: { title: string; intro: string; still: string; search: string; notFound: string; loading: string; mist: string; swapNote: (fee: string) => string; feeWord: string; sizes: string; sizeNote: string; getThereNote: string; inPrism: string; arrived: string; fareWord: string; harbour: string; station: string; causeway: string }): PrismStrings => ({
  title: L.title, intro: L.intro,
  stats: (claimed: number, total: number) => { const s = r.stats(claimed, total); return [s[0], s[1], { k: L.still, v: n(total - claimed) }]; },
  search: L.search, find: r.find, notFound: L.notFound, zoomIn: r.zoomIn, zoomOut: r.zoomOut, fit: r.fit, hint: r.hint, loading: L.loading, cell: r.cell, token: r.token, plotSize: r.plotSize, plotValue: r.plotValue,
  mist: L.mist, owned: r.owned, mine: r.mine, swap: r.swap, swapNote: (fee: number | null) => L.swapNote(fee ? ` (${L.feeWord} ${tide(fee)})` : ""), sizes: L.sizes,
  sizeLine: (k: number, price: number) => `${r.plotSize(k)} · ${tide(price)}`, sizeNote: L.sizeNote, getThere: r.getThere, getThereNote: L.getThereNote, youAreIn: r.youAreIn, inPrism: L.inPrism, noRoute: r.noRoute, modes: r.modes,
  fare: (v: number) => tide(v), noFare: r.noFare, signIn: r.signIn, arrived: (fare: number) => `${L.arrived} ${L.fareWord} ${tide(fare)}.`, backHome: r.backHome, harbour: L.harbour, station: L.station, causeway: L.causeway, toRainbowland: "Rainbowland", errors: r.errors,
});
const rainVi = rainLang({
  title: "Rainbowland", intro: "Lục địa của LAND cũ, trên bản đồ sáng lập của Rainbowland. Mỗi ô là một NFT LAND ở đúng tọa độ của nó. Một ô chờ cho tới khi LAND của nó trở về qua Cảng Di sản; khi đó nó thành một lô đất cùng địa chỉ, phát sáng theo màu hạng. Rainbowland lớn lên đúng theo nhịp chủ sở hữu trở về.",
  landGrid: "LAND trên lưới", cameHome: "Đã trở về", toCome: "Chưa trở về", search: "LAND (x, y) hoặc số token", find: "Tìm", notFound: "Không có LAND này trên lưới.", zoomIn: "Phóng to", zoomOut: "Thu nhỏ", fit: "Cả lục địa", hint: "Kéo để di chuyển, chụm hoặc cuộn để phóng to, chạm vào một ô.", loading: "Đang dựng Rainbowland…", cell: "Ô",
  token: "Token", zone: "Khu", rarity: "Độ hiếm", rarityUnknown: "chưa đọc", tier: "Hạng", cells: (k) => `${k} ô đất`, valueEarns: "giá trị, sinh lời như lô đất đã mua", subsoilOn: (p) => `+${p}% thưởng lòng đất (khai thác nguyên tố)`, subsoilOff: "không có thưởng lòng đất",
  mist: "LAND này chưa trở về.", heldBy: "Đã trở về, thuộc về", mine: "Lô này là của bạn.", swap: "Đổi LAND này ở Cảng Di sản", swapNote: (fee) => `Bạn giữ LAND này? Liên kết ví ở Cảng Di sản và đổi nó${fee}. Lô đất sẽ xuất hiện ở đây đúng tọa độ.`, feeWord: "phí",
  tiers: "Hạng", tierNames: { common: "Thường", rare: "Hiếm", epic: "Sử thi", legendary: "Huyền thoại", cyber: "Cyber" }, subsoil: "lòng đất",
  tierNote: "Hạng lấy từ độ hiếm ghi trong chính LAND: Kim cương, Thần thoại và các nguyên tố nặng nhất là Huyền thoại; nguyên tố siêu nặng, vàng, bạch kim và đá quý hoàng gia là Sử thi; nguyên tố phóng xạ và đá quý là Hiếm; khoảng một nửa đất là Thường. Đất Cyber phát sáng neon.",
  zones: "Khu", zonesNote: "Các quận trên bản đồ sáng lập của Rainbowland. Token LAND lấp các hàng phía bắc; phía nam chờ phần đất sẽ tới.", openWater: "Biển khơi",
  noToken: "Chưa có token LAND nào ở ô này. Nó thuộc bản đồ Rainbowland; LAND đã đúc lấp các hàng phía bắc, và vùng đất này mở khi token của nó tới.", toPrism: "Prism Hills, LAND trên Polygon ngay cạnh", getThere: "Cách tới",
  getThereNote: (h) => `Rainbowland nằm bên kia đại dương. Cầu Cầu Vồng có đường bộ và đường sắt từ Thành phố Ánh Sáng Đầu Tiên tới Ga Rainbowland${h ? `; phà chạy từ ${h} tới Cảng Cầu Vồng` : ""}.`,
  youAreIn: (d) => `Bạn đang ở ${d}.`, inRainbowland: "Bạn đang ở Rainbowland.", noRoute: "Chưa có đường từ đây.", modes: { walk: "Đi bộ", car: "Ô tô", train: "Tàu hỏa", ferry: "Phà", plane: "Máy bay" }, overBridge: (m) => `${m} qua Cầu Cầu Vồng`,
  noFare: "Không đủ Tide trả vé.", signIn: "Đăng nhập để di chuyển", arrived: "Chào mừng tới Rainbowland.", backHome: "Đã về Thành phố Ánh Sáng Đầu Tiên.", fareWord: "Vé", bridgeLabel: "Cầu Cầu Vồng → Thành phố Ánh Sáng Đầu Tiên", harbour: "Cảng Cầu Vồng", station: "Ga Rainbowland",
  errors: { session: "Vui lòng đăng nhập lại.", token: "Không có LAND này trên lưới.", action: "Đã có lỗi.", network: "Rainbowland chưa phản hồi. Thử lại sau giây lát.", not_owner: "Lô này không còn là của bạn.", built: "Lô này có công trình. Hãy bán công trình ở Công ty Bất động sản trước.", taken: "Có người vừa lấy lô đó. Hãy chọn lô khác.", insufficient: "Không đủ Tide để trả thêm.", plot: "Hãy chọn một lô trước.", pledged: "Lô này đang thế chấp khoản vay.", auction: "Lô này đang được đấu giá.", field: "Lô này là ruộng. Hãy thu hoạch và dọn trước." },
  tradeTitle: "Bán hoặc đổi", sellTitle: "Bán cho Ngân khố Nhà nước", sellText: (v) => `Lô đất về Ngân khố Nhà nước, bạn nhận ${v} vào số dư (Tide Di sản: dùng mua đất, không gửi được).`, sellButton: (v) => `Bán với giá ${v}`,
  sellConfirm: (v) => `Bán lô này cho Ngân khố Nhà nước với giá ${v}? Không thể hoàn tác.`, sold: (v) => `Đã bán. ${v} đã vào số dư.`, exchangeTitle: "Đổi lấy một lô trên lục địa chính",
  exchangeText: (fee) => `Một lô trống ngẫu nhiên, xa Thành phố Ánh Sáng Đầu Tiên. Bạn trả ${fee} cộng phần chênh lệch nếu lô mới đáng giá hơn.`, centre: "Cũng chọn từ Thành phố Ánh Sáng Đầu Tiên", valueWord: "giá trị",
  extra: (v, d) => `Cần trả thêm: ${v}${d ? ` + ${d} phí giao dịch` : ""}`, reroll: "Lô khác", exchangeButton: (v) => `Đổi (trả ${v})`, exchangeConfirm: (a, v) => `Đổi lô này lấy ${a} và trả ${v}? Không thể hoàn tác.`, exchanged: (a) => `Xong. ${a} là của bạn.`, noOffer: "Hiện không có lô trống nào trên lục địa chính.",
});
const rainZh = rainLang({
  title: "Rainbowland", intro: "舊 LAND 的大陸，位於 Rainbowland 創始地圖上。每一格都是一個位於自己座標的 LAND NFT。格子會等到它的 LAND 經由遺產港回家，然後在同一地址變成地塊，發出其等級的顏色。Rainbowland 隨著持有人回歸而成長。",
  landGrid: "格網上的 LAND", cameHome: "已回家", toCome: "尚未回家", search: "LAND（x, y）或代幣編號", find: "尋找", notFound: "格網上沒有這個 LAND。", zoomIn: "放大", zoomOut: "縮小", fit: "整片大陸", hint: "拖曳移動，捏合或滾動縮放，點擊一格。", loading: "正在升起 Rainbowland…", cell: "格",
  token: "代幣", zone: "區域", rarity: "稀有度", rarityUnknown: "尚未讀取", tier: "等級", cells: (k) => `${k} 格土地`, valueEarns: "價值，收益與購買的地塊相同", subsoilOn: (p) => `+${p}% 地下加成（用於開採元素）`, subsoilOff: "沒有地下加成",
  mist: "這個 LAND 還沒回家。", heldBy: "已回家，持有人", mine: "這塊地是你的。", swap: "在遺產港兌換這個 LAND", swapNote: (fee) => `持有這個 LAND？在遺產港連結你的錢包並兌換${fee}。地塊會出現在這裡的同一座標。`, feeWord: "手續費",
  tiers: "等級", tierNames: { common: "普通", rare: "稀有", epic: "史詩", legendary: "傳說", cyber: "賽博" }, subsoil: "地下",
  tierNote: "等級來自 LAND 本身記載的稀有度：鑽石、神話和最重的元素為傳說；超重元素、黃金、鉑和皇家寶石為史詩；放射性元素和寶石為稀有；約一半的土地為普通。賽博土地發出霓虹光。",
  zones: "區域", zonesNote: "Rainbowland 創始地圖上的各區。LAND 代幣填滿北邊幾排；南邊等待之後的土地。", openWater: "開闊海域",
  noToken: "這一格還沒有 LAND 代幣。它是 Rainbowland 地圖的一部分；已鑄造的 LAND 填滿北邊幾排，這塊土地等代幣到來時開放。", toPrism: "稜鏡丘陵，隔壁的 Polygon LAND", getThere: "怎麼去",
  getThereNote: (h) => `Rainbowland 在大洋對岸。彩虹橋有公路和鐵路從初光城通往 Rainbowland 車站${h ? `；渡輪從 ${h} 開往彩虹港` : ""}。`,
  youAreIn: (d) => `你在 ${d}。`, inRainbowland: "你在 Rainbowland。", noRoute: "這裡還沒有路線。", modes: { walk: "步行", car: "汽車", train: "火車", ferry: "渡輪", plane: "飛機" }, overBridge: (m) => `${m}經彩虹橋`,
  noFare: "Tide 不夠付車資。", signIn: "登入後即可旅行", arrived: "歡迎來到 Rainbowland。", backHome: "回到初光城了。", fareWord: "車資", bridgeLabel: "彩虹橋 → 初光城", harbour: "彩虹港", station: "Rainbowland 車站",
  errors: { session: "請重新登入。", token: "格網上沒有這個 LAND。", action: "出了點問題。", network: "Rainbowland 目前沒有回應。請稍後再試。", not_owner: "這塊地已經不是你的了。", built: "這塊地上有建築。請先在房地產仲介賣掉建築。", taken: "有人剛拿走那塊地。再抽一塊。", insufficient: "Tide 不夠支付差額。", plot: "請先抽一塊地。", pledged: "這塊地已抵押貸款。", auction: "這塊地正在拍賣。", field: "這塊地是農田。請先收成並清空。" },
  tradeTitle: "出售或交換", sellTitle: "賣給國庫", sellText: (v) => `地塊歸國庫，你的餘額會收到 ${v}（遺產 Tide：可買地，不能轉送）。`, sellButton: (v) => `以 ${v} 出售`,
  sellConfirm: (v) => `以 ${v} 把這塊地賣給國庫？此操作無法撤銷。`, sold: (v) => `已售出。${v} 已入你的餘額。`, exchangeTitle: "換成主大陸上的地塊",
  exchangeText: (fee) => `一塊隨機的空地，離初光城較遠。你支付 ${fee}，若新地塊價值更高再補差額。`, centre: "也從初光城中挑選", valueWord: "價值",
  extra: (v, d) => `需補付：${v}${d ? ` + ${d} 交易規費` : ""}`, reroll: "換一塊", exchangeButton: (v) => `交換（支付 ${v}）`, exchangeConfirm: (a, v) => `把這塊地換成 ${a} 並支付 ${v}？此操作無法撤銷。`, exchanged: (a) => `完成。${a} 是你的了。`, noOffer: "主大陸目前沒有空地。",
});
const rainId = rainLang({
  title: "Rainbowland", intro: "Benua LAND lama, di peta pendiri Rainbowland. Setiap petak adalah satu NFT LAND di koordinatnya sendiri. Sebuah petak menunggu sampai LAND-nya pulang lewat Pelabuhan Warisan; lalu menjadi petak tanah di alamat yang sama, bercahaya dengan warna tingkatnya. Rainbowland tumbuh tepat seiring pemiliknya kembali.",
  landGrid: "LAND di kisi", cameHome: "Sudah pulang", toCome: "Belum pulang", search: "LAND (x, y) atau nomor token", find: "Cari", notFound: "LAND itu tidak ada di kisi.", zoomIn: "Perbesar", zoomOut: "Perkecil", fit: "Seluruh benua", hint: "Seret untuk bergerak, cubit atau gulir untuk zoom, ketuk sebuah petak.", loading: "Membangun Rainbowland…", cell: "Petak",
  token: "Token", zone: "Zona", rarity: "Kelangkaan", rarityUnknown: "belum dibaca", tier: "Tingkat", cells: (k) => `${k} petak tanah`, valueEarns: "nilai, menghasilkan seperti petak yang dibeli", subsoilOn: (p) => `+${p}% bonus bawah tanah (untuk menambang unsur)`, subsoilOff: "tanpa bonus bawah tanah",
  mist: "LAND ini belum pulang.", heldBy: "Sudah pulang, dimiliki", mine: "Petak ini milikmu.", swap: "Tukar LAND ini di Pelabuhan Warisan", swapNote: (fee) => `Punya LAND ini? Hubungkan dompetmu di Pelabuhan Warisan dan tukarkan${fee}. Petaknya muncul di sini di koordinat yang sama.`, feeWord: "biaya",
  tiers: "Tingkat", tierNames: { common: "Biasa", rare: "Langka", epic: "Epik", legendary: "Legendaris", cyber: "Cyber" }, subsoil: "bawah tanah",
  tierNote: "Tingkat berasal dari kelangkaan yang tertulis di LAND itu sendiri: Berlian, Mitos, dan unsur terberat adalah Legendaris; unsur super berat, emas, platinum, dan permata kerajaan adalah Epik; unsur radioaktif dan permata adalah Langka; sekitar separuh tanah adalah Biasa. Tanah Cyber bercahaya neon.",
  zones: "Zona", zonesNote: "Distrik-distrik di peta pendiri Rainbowland. Token LAND mengisi baris utara; selatan menunggu tanah yang akan datang.", openWater: "Laut lepas",
  noToken: "Belum ada token LAND di petak ini. Petak ini bagian dari peta Rainbowland; LAND yang dicetak mengisi baris utara, dan tanah ini terbuka saat tokennya datang.", toPrism: "Prism Hills, LAND Polygon di sebelahnya", getThere: "Cara ke sana",
  getThereNote: (h) => `Rainbowland ada di seberang samudra. Jembatan Pelangi membawa jalan dan rel dari Kota Cahaya Pertama ke Stasiun Rainbowland${h ? `; feri berlayar dari ${h} ke Pelabuhan Pelangi` : ""}.`,
  youAreIn: (d) => `Kamu berada di ${d}.`, inRainbowland: "Kamu berada di Rainbowland.", noRoute: "Belum ada jalan dari sini.", modes: { walk: "Jalan kaki", car: "Mobil", train: "Kereta", ferry: "Feri", plane: "Pesawat" }, overBridge: (m) => `${m} lewat Jembatan Pelangi`,
  noFare: "Tide tidak cukup untuk ongkos.", signIn: "Masuk untuk bepergian", arrived: "Selamat datang di Rainbowland.", backHome: "Kembali di Kota Cahaya Pertama.", fareWord: "Ongkos", bridgeLabel: "Jembatan Pelangi → Kota Cahaya Pertama", harbour: "Pelabuhan Pelangi", station: "Stasiun Rainbowland",
  errors: { session: "Silakan masuk lagi.", token: "LAND itu tidak ada di kisi.", action: "Terjadi kesalahan.", network: "Rainbowland belum menjawab. Coba lagi sebentar lagi.", not_owner: "Petak ini bukan milikmu lagi.", built: "Ada bangunan di petak ini. Jual bangunannya dulu di agen Properti.", taken: "Seseorang baru saja mengambil petak itu. Acak yang lain.", insufficient: "Tide tidak cukup untuk pembayaran tambahan.", plot: "Acak petak dulu.", pledged: "Petak ini dijaminkan untuk pinjaman.", auction: "Petak ini sedang dilelang.", field: "Petak ini ladang. Panen dan bersihkan dulu." },
  tradeTitle: "Jual atau tukar", sellTitle: "Jual ke Kas Negara", sellText: (v) => `Petak masuk ke Kas Negara, kamu mendapat ${v} di saldomu (Tide Warisan: untuk membeli tanah, tidak bisa dikirim).`, sellButton: (v) => `Jual seharga ${v}`,
  sellConfirm: (v) => `Jual petak ini ke Kas Negara seharga ${v}? Ini tidak bisa dibatalkan.`, sold: (v) => `Terjual. ${v} ada di saldomu.`, exchangeTitle: "Tukar dengan petak di benua utama",
  exchangeText: (fee) => `Petak kosong acak, jauh dari Kota Cahaya Pertama. Kamu membayar ${fee} ditambah selisihnya jika petak baru lebih bernilai.`, centre: "Juga pilih dari Kota Cahaya Pertama", valueWord: "nilai",
  extra: (v, d) => `Tambahan yang dibayar: ${v}${d ? ` + ${d} bea transaksi` : ""}`, reroll: "Petak lain", exchangeButton: (v) => `Tukar (bayar ${v})`, exchangeConfirm: (a, v) => `Tukar petak ini dengan ${a} dan bayar ${v}? Ini tidak bisa dibatalkan.`, exchanged: (a) => `Selesai. ${a} milikmu.`, noOffer: "Tidak ada petak kosong di benua utama saat ini.",
});
const rainFr = rainLang({
  title: "Rainbowland", intro: "Le continent de l'ancien LAND, sur la carte fondatrice de Rainbowland. Chaque case est un NFT LAND à ses propres coordonnées. Une case attend que son LAND revienne par le Port du Patrimoine ; elle devient alors une parcelle à la même adresse, brillant de la couleur de son rang. Rainbowland grandit exactement au rythme du retour de ses propriétaires.",
  landGrid: "LAND sur la grille", cameHome: "Revenus", toCome: "Encore à revenir", search: "LAND (x, y) ou numéro de token", find: "Chercher", notFound: "Ce LAND n'est pas sur la grille.", zoomIn: "Zoomer", zoomOut: "Dézoomer", fit: "Tout le continent", hint: "Glissez pour bouger, pincez ou faites défiler pour zoomer, touchez une case.", loading: "Rainbowland se lève…", cell: "Case",
  token: "Token", zone: "Zone", rarity: "Rareté", rarityUnknown: "pas encore lue", tier: "Rang", cells: (k) => `${k} case${k === 1 ? "" : "s"} de terrain`, valueEarns: "de valeur, rapporte comme une parcelle achetée", subsoilOn: (p) => `+${p} % de bonus du sous-sol (pour l'extraction des éléments)`, subsoilOff: "pas de bonus du sous-sol",
  mist: "Ce LAND n'est pas encore revenu.", heldBy: "Revenu, détenu par", mine: "Cette parcelle est à vous.", swap: "Échanger ce LAND au Port du Patrimoine", swapNote: (fee) => `Vous détenez ce LAND ? Liez votre portefeuille au Port du Patrimoine et échangez-le${fee}. La parcelle apparaît ici aux mêmes coordonnées.`, feeWord: "frais",
  tiers: "Rangs", tierNames: { common: "Commun", rare: "Rare", epic: "Épique", legendary: "Légendaire", cyber: "Cyber" }, subsoil: "sous-sol",
  tierNote: "Le rang vient de la rareté inscrite dans le LAND lui-même : Diamant, Mythique et les éléments les plus lourds sont Légendaires ; les éléments superlourds, l'or, le platine et les gemmes royales sont Épiques ; les éléments radioactifs et les gemmes sont Rares ; environ la moitié des terres sont Communes. Les terres Cyber brillent en néon.",
  zones: "Zones", zonesNote: "Les quartiers de la carte fondatrice de Rainbowland. Les tokens LAND remplissent ses rangées nord ; le sud attend les terres à venir.", openWater: "Haute mer",
  noToken: "Aucun token LAND sur cette case pour l'instant. Elle fait partie de la carte de Rainbowland ; les LAND frappés remplissent les rangées nord, et cette terre s'ouvre quand ses tokens arrivent.", toPrism: "Prism Hills, le LAND Polygon voisin", getThere: "Comment y aller",
  getThereNote: (h) => `Rainbowland se trouve de l'autre côté de l'océan. Le Pont Arc-en-ciel porte une route et une voie ferrée de la Cité de la Première Lumière à la gare de Rainbowland${h ? ` ; le ferry part de ${h} vers le Port Arc-en-ciel` : ""}.`,
  youAreIn: (d) => `Vous êtes à ${d}.`, inRainbowland: "Vous êtes à Rainbowland.", noRoute: "Pas encore de chemin depuis ici.", modes: { walk: "À pied", car: "Voiture", train: "Train", ferry: "Ferry", plane: "Avion" }, overBridge: (m) => `${m} par le Pont Arc-en-ciel`,
  noFare: "Pas assez de Tide pour le billet.", signIn: "Connectez-vous pour voyager", arrived: "Bienvenue à Rainbowland.", backHome: "De retour à la Cité de la Première Lumière.", fareWord: "Billet", bridgeLabel: "Pont Arc-en-ciel → Cité de la Première Lumière", harbour: "Port Arc-en-ciel", station: "Gare de Rainbowland",
  errors: { session: "Veuillez vous reconnecter.", token: "Ce LAND n'est pas sur la grille.", action: "Une erreur s'est produite.", network: "Rainbowland ne répond pas pour le moment. Réessayez dans un instant.", not_owner: "Cette parcelle n'est plus à vous.", built: "Un bâtiment se trouve sur cette parcelle. Vendez-le d'abord à l'agence immobilière.", taken: "Quelqu'un vient de prendre cette parcelle. Tirez-en une autre.", insufficient: "Pas assez de Tide pour le supplément.", plot: "Tirez d'abord une parcelle.", pledged: "Cette parcelle est mise en garantie d'un prêt.", auction: "Cette parcelle est aux enchères.", field: "Cette parcelle est un champ. Récoltez et videz-le d'abord." },
  tradeTitle: "Vendre ou échanger", sellTitle: "Vendre au Trésor public", sellText: (v) => `La parcelle revient au Trésor public, vous recevez ${v} sur votre solde (Tide du Patrimoine : achète des terrains, ne peut pas être envoyé).`, sellButton: (v) => `Vendre pour ${v}`,
  sellConfirm: (v) => `Vendre cette parcelle au Trésor public pour ${v} ? C'est irréversible.`, sold: (v) => `Vendue. ${v} sont sur votre solde.`, exchangeTitle: "Échanger contre une parcelle du continent principal",
  exchangeText: (fee) => `Une parcelle libre au hasard, loin de la Cité de la Première Lumière. Vous payez ${fee} plus la différence si la nouvelle parcelle vaut davantage.`, centre: "Choisir aussi dans la Cité de la Première Lumière", valueWord: "de valeur",
  extra: (v, d) => `Supplément à payer : ${v}${d ? ` + ${d} de droits de transaction` : ""}`, reroll: "Une autre parcelle", exchangeButton: (v) => `Échanger (payer ${v})`, exchangeConfirm: (a, v) => `Échanger cette parcelle contre ${a} et payer ${v} ? C'est irréversible.`, exchanged: (a) => `C'est fait. ${a} est à vous.`, noOffer: "Aucune parcelle libre sur le continent principal pour le moment.",
});
const prismVi = prismLang(rainVi, { title: "Prism Hills", intro: "Lục địa của LAND trên Polygon, cạnh Rainbowland: đồi thoai thoải và một bến cảng lởm chởm, không có nhà. Mỗi ô là một NFT LAND. Một ô vẫn là sườn đồi hoang cho tới khi LAND của nó trở về qua Cảng Di sản; khi đó nó thành một lô nhỏ 1 tới 3 ô cùng địa chỉ.", still: "Còn hoang", search: "Thửa (x, y) hoặc số token", notFound: "Không có thửa này trên lưới.", loading: "Đang dựng Prism Hills…", mist: "Sườn đồi hoang: LAND này chưa trở về.", swapNote: (fee) => `Bạn giữ LAND này trên Polygon? Liên kết ví ở Cảng Di sản và đổi nó${fee}. Lô đất sẽ xuất hiện ở đây cùng địa chỉ.`, feeWord: "phí", sizes: "Kích thước lô", sizeNote: "Kích thước cố định theo số token: khoảng sáu trên mười lô là một ô, ba trên mười là hai ô, một trên mười là ba ô.", getThereNote: "Prism Hills nằm cạnh Rainbowland. Phà chạy từ Cảng Cầu Vồng tới Cảng Prism, và Đường đắp Prism có đường bộ và đường sắt từ Ga Rainbowland.", inPrism: "Bạn đang ở Prism Hills.", arrived: "Chào mừng tới Prism Hills.", fareWord: "Vé", harbour: "Cảng Prism", station: "Ga Prism Hills", causeway: "Đường đắp Prism → Rainbowland" });
const prismZh = prismLang(rainZh, { title: "稜鏡丘陵", intro: "Polygon 上 LAND 的大陸，位於 Rainbowland 旁：起伏的丘陵和曲折的港灣，沒有房屋。每一格是一個 LAND NFT。格子在它的 LAND 經由遺產港回家前都是荒野山坡；之後在同一地址變成 1 到 3 格的小地塊。", still: "仍是荒野", search: "地塊（x, y）或代幣編號", notFound: "格網上沒有這塊地。", loading: "正在升起稜鏡丘陵…", mist: "荒野山坡：這個 LAND 還沒回家。", swapNote: (fee) => `持有這個 Polygon 上的 LAND？在遺產港連結你的錢包並兌換${fee}。地塊會出現在這裡的同一地址。`, feeWord: "手續費", sizes: "地塊大小", sizeNote: "大小由代幣編號決定：約十分之六的地塊是一格，十分之三是兩格，十分之一是三格。", getThereNote: "稜鏡丘陵位於 Rainbowland 旁。渡輪從彩虹港開往稜鏡港，稜鏡堤道有公路和鐵路從 Rainbowland 車站出發。", inPrism: "你在稜鏡丘陵。", arrived: "歡迎來到稜鏡丘陵。", fareWord: "車資", harbour: "稜鏡港", station: "稜鏡丘陵車站", causeway: "稜鏡堤道 → Rainbowland" });
const prismId = prismLang(rainId, { title: "Prism Hills", intro: "Benua LAND di Polygon, di samping Rainbowland: bukit bergelombang dan pelabuhan bergerigi, tanpa rumah. Setiap petak adalah satu NFT LAND. Sebuah petak tetap lereng liar sampai LAND-nya pulang lewat Pelabuhan Warisan; lalu menjadi petak kecil 1 sampai 3 petak di alamat yang sama.", still: "Masih liar", search: "Persil (x, y) atau nomor token", notFound: "Persil itu tidak ada di kisi.", loading: "Membangun Prism Hills…", mist: "Lereng liar: LAND ini belum pulang.", swapNote: (fee) => `Punya LAND ini di Polygon? Hubungkan dompetmu di Pelabuhan Warisan dan tukarkan${fee}. Petaknya muncul di sini di alamat yang sama.`, feeWord: "biaya", sizes: "Ukuran petak", sizeNote: "Ukurannya ditentukan nomor token: sekitar enam dari sepuluh petak berukuran satu petak, tiga dari sepuluh dua petak, satu dari sepuluh tiga petak.", getThereNote: "Prism Hills ada di samping Rainbowland. Feri berlayar dari Pelabuhan Pelangi ke Pelabuhan Prism, dan Tanggul Prism membawa jalan dan rel dari Stasiun Rainbowland.", inPrism: "Kamu berada di Prism Hills.", arrived: "Selamat datang di Prism Hills.", fareWord: "Ongkos", harbour: "Pelabuhan Prism", station: "Stasiun Prism Hills", causeway: "Tanggul Prism → Rainbowland" });
const prismFr = prismLang(rainFr, { title: "Prism Hills", intro: "Le continent du LAND sur Polygon, à côté de Rainbowland : des collines ondulées et un port découpé, sans maisons. Chaque case est un NFT LAND. Une case reste une colline sauvage jusqu'à ce que son LAND revienne par le Port du Patrimoine ; elle devient alors une petite parcelle de 1 à 3 cases à la même adresse.", still: "Encore sauvages", search: "Parcelle (x, y) ou numéro de token", notFound: "Cette parcelle n'est pas sur la grille.", loading: "Prism Hills se lève…", mist: "Colline sauvage : ce LAND n'est pas encore revenu.", swapNote: (fee) => `Vous détenez ce LAND sur Polygon ? Liez votre portefeuille au Port du Patrimoine et échangez-le${fee}. La parcelle apparaît ici à la même adresse.`, feeWord: "frais", sizes: "Tailles des parcelles", sizeNote: "La taille dépend du numéro de token : environ six parcelles sur dix font une case, trois sur dix deux cases, une sur dix trois cases.", getThereNote: "Prism Hills se trouve à côté de Rainbowland. Le ferry part du Port Arc-en-ciel vers le Port Prism, et la Chaussée Prism porte une route et une voie ferrée depuis la gare de Rainbowland.", inPrism: "Vous êtes à Prism Hills.", arrived: "Bienvenue à Prism Hills.", fareWord: "Billet", harbour: "Port Prism", station: "Gare de Prism Hills", causeway: "Chaussée Prism → Rainbowland" });

const rainBg = rainLang({
  title: "Rainbowland", intro: "Континентът на старата LAND, върху основателската карта на Rainbowland. Всяко поле е LAND NFT на собствените си координати. Полето чака своята LAND да се върне през Пристанището на наследството; тогава става парцел на същия адрес, светещ в цвета на ранга си. Rainbowland расте точно толкова бързо, колкото се връщат собствениците му.",
  landGrid: "LAND в мрежата", cameHome: "Върнали се", toCome: "Още предстоят", search: "LAND (x, y) или номер на токен", find: "Търси", notFound: "Тази LAND не е в мрежата.", zoomIn: "Приближи", zoomOut: "Отдалечи", fit: "Целият континент", hint: "Плъзнете за движение, щипнете или скролнете за мащаб, докоснете поле.", loading: "Rainbowland се издига…", cell: "Поле",
  token: "Токен", zone: "Зона", rarity: "Рядкост", rarityUnknown: "още не е прочетена", tier: "Ранг", cells: (k) => `${k} ${k === 1 ? "поле" : "полета"} земя`, valueEarns: "стойност, носи доход като купен парцел", subsoilOn: (p) => `+${p}% бонус от недрата (за добив на елементи)`, subsoilOff: "без бонус от недрата",
  mist: "Тази LAND още не се е върнала.", heldBy: "Върнала се, притежава я", mine: "Този парцел е ваш.", swap: "Размени тази LAND в Пристанището на наследството", swapNote: (fee) => `Притежавате тази LAND? Свържете портфейла си в Пристанището на наследството и я разменете${fee}. Парцелът се появява тук на същите координати.`, feeWord: "такса",
  tiers: "Рангове", tierNames: { common: "Обикновен", rare: "Рядък", epic: "Епичен", legendary: "Легендарен", cyber: "Кибер" }, subsoil: "недра",
  tierNote: "Рангът идва от рядкостта, записана в самата LAND: Диамант, Митичен и най-тежките елементи са Легендарни; свръхтежките елементи, златото, платината и кралските скъпоценни камъни са Епични; радиоактивните елементи и скъпоценните камъни са Редки; около половината земи са Обикновени. Кибер земите светят в неон.",
  zones: "Зони", zonesNote: "Кварталите от основателската карта на Rainbowland. Токените LAND запълват северните ѝ редове; югът чака бъдещите земи.", openWater: "Открито море",
  noToken: "На това поле засега няма токен LAND. То е част от картата на Rainbowland; изсечените LAND запълват северните редове, а тази земя се отваря, когато пристигнат токените ѝ.", toPrism: "Prism Hills, съседната LAND в Polygon", getThere: "Как да стигнете",
  getThereNote: (h) => `Rainbowland е отвъд океана. Дъговият мост носи път и железница от First Light City до гара Rainbowland${h ? `; фериботът тръгва от ${h} до Дъговото пристанище` : ""}.`,
  youAreIn: (d) => `Намирате се в ${d}.`, inRainbowland: "Намирате се в Rainbowland.", noRoute: "Още няма път оттук.", modes: { walk: "Пеша", car: "Кола", train: "Влак", ferry: "Ферибот", plane: "Самолет" }, overBridge: (m) => `${m} по Дъговия мост`,
  noFare: "Няма достатъчно Tide за билета.", signIn: "Влезте, за да пътувате", arrived: "Добре дошли в Rainbowland.", backHome: "Обратно в First Light City.", fareWord: "Цена", bridgeLabel: "Дъгов мост → First Light City", harbour: "Дъгово пристанище", station: "Гара Rainbowland",
  errors: { session: "Моля, влезте отново.", token: "Тази LAND не е в мрежата.", action: "Нещо се обърка.", network: "Rainbowland не отговаря в момента. Опитайте след малко.", not_owner: "Този парцел вече не е ваш.", built: "На този парцел има сграда. Първо я продайте в агенцията за имоти.", taken: "Някой току-що взе този парцел. Изтеглете друг.", insufficient: "Няма достатъчно Tide за доплащането.", plot: "Първо изтеглете парцел.", pledged: "Този парцел е заложен за заем.", auction: "Този парцел е на търг.", field: "Този парцел е нива. Първо приберете реколтата и я изчистете." },
  tradeTitle: "Продай или размени", sellTitle: "Продай на Държавната хазна", sellText: (v) => `Парцелът се връща на Държавната хазна, вие получавате ${v} по баланса си (Tide от Наследството: купува земя, не може да се изпраща).`, sellButton: (v) => `Продай за ${v}`,
  sellConfirm: (v) => `Да продадем ли този парцел на Държавната хазна за ${v}? Това е необратимо.`, sold: (v) => `Продаден. ${v} са по баланса ви.`, exchangeTitle: "Размени за парцел на главния континент",
  exchangeText: (fee) => `Случаен свободен парцел, далеч от First Light City. Плащате ${fee} плюс разликата, ако новият парцел струва повече.`, centre: "Избирай и в First Light City", valueWord: "стойност",
  extra: (v, d) => `Доплащане: ${v}${d ? ` + ${d} такса за сделка` : ""}`, reroll: "Друг парцел", exchangeButton: (v) => `Размени (плати ${v})`, exchangeConfirm: (a, v) => `Да разменим ли този парцел за ${a} и да платим ${v}? Това е необратимо.`, exchanged: (a) => `Готово. ${a} е ваш.`, noOffer: "В момента няма свободен парцел на главния континент.",
});
const prismBg = prismLang(rainBg, { title: "Prism Hills", intro: "Континентът на LAND в Polygon, до Rainbowland: вълнисти хълмове и назъбено пристанище, без къщи. Всяко поле е LAND NFT. Полето остава див склон, докато неговата LAND не се върне през Пристанището на наследството; тогава става малък парцел от 1 до 3 полета на същия адрес.", still: "Още диви", search: "Парцел (x, y) или номер на токен", notFound: "Този парцел не е в мрежата.", loading: "Prism Hills се издига…", mist: "Див склон: тази LAND още не се е върнала.", swapNote: (fee) => `Притежавате тази LAND в Polygon? Свържете портфейла си в Пристанището на наследството и я разменете${fee}. Парцелът се появява тук на същия адрес.`, feeWord: "такса", sizes: "Размери на парцелите", sizeNote: "Размерът зависи от номера на токена: около шест от десет парцела са едно поле, три от десет две полета, един от десет три полета.", getThereNote: "Prism Hills е до Rainbowland. Фериботът плава от Дъговото пристанище до Пристанище Prism, а Насипът Prism носи път и железница от гара Rainbowland.", inPrism: "Намирате се в Prism Hills.", arrived: "Добре дошли в Prism Hills.", fareWord: "Цена", harbour: "Пристанище Prism", station: "Гара Prism Hills", causeway: "Насип Prism → Rainbowland" });

const rainIt = rainLang({
  title: "Rainbowland", intro: "Il continente del vecchio LAND, sulla mappa fondatrice di Rainbowland. Ogni casella è un NFT LAND alle sue coordinate. La casella aspetta che il suo LAND torni dal Porto del Patrimonio; allora diventa un lotto allo stesso indirizzo, che brilla del colore del suo rango. Rainbowland cresce esattamente alla velocità con cui tornano i suoi proprietari.",
  landGrid: "LAND sulla griglia", cameHome: "Tornati a casa", toCome: "Ancora in arrivo", search: "LAND (x, y) o numero del token", find: "Cerca", notFound: "Questo LAND non è sulla griglia.", zoomIn: "Ingrandisci", zoomOut: "Riduci", fit: "Tutto il continente", hint: "Trascina per spostarti, pizzica o scorri per lo zoom, tocca una casella.", loading: "Rainbowland sta sorgendo…", cell: "Casella",
  token: "Token", zone: "Zona", rarity: "Rarità", rarityUnknown: "non ancora letta", tier: "Rango", cells: (k) => `${k} ${k === 1 ? "casella" : "caselle"} di terra`, valueEarns: "di valore, rende come un lotto acquistato", subsoilOn: (p) => `+${p}% di bonus del sottosuolo (per l'estrazione di elementi)`, subsoilOff: "nessun bonus del sottosuolo",
  mist: "Questo LAND non è ancora tornato a casa.", heldBy: "Tornato a casa, di proprietà di", mine: "Questo lotto è tuo.", swap: "Scambia questo LAND al Porto del Patrimonio", swapNote: (fee) => `Possiedi questo LAND? Collega il tuo portafoglio al Porto del Patrimonio e scambialo${fee}. Il lotto compare qui alle stesse coordinate.`, feeWord: "commissione",
  tiers: "Ranghi", tierNames: { common: "Comune", rare: "Raro", epic: "Epico", legendary: "Leggendario", cyber: "Cyber" }, subsoil: "sottosuolo",
  tierNote: "Il rango viene dalla rarità scritta nel LAND stesso: Diamante, Mitico e gli elementi più pesanti sono Leggendari; gli elementi superpesanti, l'oro, il platino e le gemme reali sono Epici; gli elementi radioattivi e le gemme sono Rari; circa metà delle terre sono Comuni. Le terre Cyber brillano al neon.",
  zones: "Zone", zonesNote: "I quartieri della mappa fondatrice di Rainbowland. I token LAND riempiono le sue file a nord; il sud aspetta le terre future.", openWater: "Mare aperto",
  noToken: "Per ora nessun token LAND su questa casella. Fa parte della mappa di Rainbowland; i LAND coniati riempiono le file a nord, e questa terra si apre quando arrivano i suoi token.", toPrism: "Prism Hills, il LAND Polygon vicino", getThere: "Come arrivarci",
  getThereNote: (h) => `Rainbowland si trova oltre l'oceano. Il Ponte Arcobaleno porta una strada e una ferrovia da First Light City alla stazione di Rainbowland${h ? `; il traghetto parte da ${h} per il Porto Arcobaleno` : ""}.`,
  youAreIn: (d) => `Ti trovi a ${d}.`, inRainbowland: "Ti trovi a Rainbowland.", noRoute: "Ancora nessuna strada da qui.", modes: { walk: "A piedi", car: "Auto", train: "Treno", ferry: "Traghetto", plane: "Aereo" }, overBridge: (m) => `${m} sul Ponte Arcobaleno`,
  noFare: "Tide insufficienti per il biglietto.", signIn: "Accedi per viaggiare", arrived: "Benvenuto a Rainbowland.", backHome: "Di nuovo a First Light City.", fareWord: "Biglietto", bridgeLabel: "Ponte Arcobaleno → First Light City", harbour: "Porto Arcobaleno", station: "Stazione di Rainbowland",
  errors: { session: "Accedi di nuovo.", token: "Questo LAND non è sulla griglia.", action: "Qualcosa è andato storto.", network: "Rainbowland non risponde in questo momento. Riprova tra poco.", not_owner: "Questo lotto non è più tuo.", built: "Su questo lotto c'è un edificio. Vendilo prima all'agenzia immobiliare.", taken: "Qualcuno ha appena preso questo lotto. Estraine un altro.", insufficient: "Tide insufficienti per il supplemento.", plot: "Estrai prima un lotto.", pledged: "Questo lotto è dato in garanzia per un prestito.", auction: "Questo lotto è all'asta.", field: "Questo lotto è un campo. Raccogli e sgomberalo prima." },
  tradeTitle: "Vendi o scambia", sellTitle: "Vendi al Tesoro dello Stato", sellText: (v) => `Il lotto torna al Tesoro dello Stato, ricevi ${v} sul tuo saldo (Tide del Patrimonio: compra terreni, non si può inviare).`, sellButton: (v) => `Vendi per ${v}`,
  sellConfirm: (v) => `Vendere questo lotto al Tesoro dello Stato per ${v}? È irreversibile.`, sold: (v) => `Venduto. ${v} sono sul tuo saldo.`, exchangeTitle: "Scambia con un lotto del continente principale",
  exchangeText: (fee) => `Un lotto libero a caso, lontano da First Light City. Paghi ${fee} più la differenza se il nuovo lotto vale di più.`, centre: "Scegli anche a First Light City", valueWord: "di valore",
  extra: (v, d) => `Supplemento da pagare: ${v}${d ? ` + ${d} di imposta sugli atti` : ""}`, reroll: "Un altro lotto", exchangeButton: (v) => `Scambia (paga ${v})`, exchangeConfirm: (a, v) => `Scambiare questo lotto con ${a} e pagare ${v}? È irreversibile.`, exchanged: (a) => `Fatto. ${a} è tuo.`, noOffer: "Al momento nessun lotto libero sul continente principale.",
});
const prismIt = prismLang(rainIt, { title: "Prism Hills", intro: "Il continente del LAND su Polygon, accanto a Rainbowland: colline ondulate e un porto frastagliato, senza case. Ogni casella è un NFT LAND. Una casella resta un pendio selvatico finché il suo LAND non torna dal Porto del Patrimonio; allora diventa un piccolo lotto da 1 a 3 caselle allo stesso indirizzo.", still: "Ancora selvatiche", search: "Particella (x, y) o numero del token", notFound: "Questa particella non è sulla griglia.", loading: "Prism Hills sta sorgendo…", mist: "Pendio selvatico: questo LAND non è ancora tornato.", swapNote: (fee) => `Possiedi questo LAND su Polygon? Collega il tuo portafoglio al Porto del Patrimonio e scambialo${fee}. Il lotto compare qui allo stesso indirizzo.`, feeWord: "commissione", sizes: "Dimensioni dei lotti", sizeNote: "La dimensione dipende dal numero del token: circa sei lotti su dieci sono di una casella, tre su dieci di due caselle, uno su dieci di tre caselle.", getThereNote: "Prism Hills si trova accanto a Rainbowland. Il traghetto va dal Porto Arcobaleno al Porto Prism, e la Diga Prism porta una strada e una ferrovia dalla stazione di Rainbowland.", inPrism: "Ti trovi a Prism Hills.", arrived: "Benvenuto a Prism Hills.", fareWord: "Biglietto", harbour: "Porto Prism", station: "Stazione di Prism Hills", causeway: "Diga Prism → Rainbowland" });

const rainDe = rainLang({
  title: "Rainbowland", intro: "Der Kontinent des alten LAND, auf der Gründerkarte von Rainbowland. Jedes Feld ist ein LAND-NFT an seinen eigenen Koordinaten. Das Feld wartet, bis sein LAND über den Erbe-Hafen heimkehrt; dann wird es ein Grundstück an derselben Adresse, das in der Farbe seines Rangs leuchtet. Rainbowland wächst genau so schnell, wie seine Besitzer heimkehren.",
  landGrid: "LAND auf dem Raster", cameHome: "Heimgekehrt", toCome: "Noch ausstehend", search: "LAND (x, y) oder Tokennummer", find: "Suchen", notFound: "Dieses LAND ist nicht auf dem Raster.", zoomIn: "Vergrößern", zoomOut: "Verkleinern", fit: "Ganzer Kontinent", hint: "Ziehen zum Verschieben, Kneifen oder Scrollen zum Zoomen, Feld antippen.", loading: "Rainbowland erhebt sich…", cell: "Feld",
  token: "Token", zone: "Zone", rarity: "Seltenheit", rarityUnknown: "noch nicht gelesen", tier: "Rang", cells: (k) => `${k} ${k === 1 ? "Feld" : "Felder"} Land`, valueEarns: "Wert, bringt Ertrag wie ein gekauftes Grundstück", subsoilOn: (p) => `+${p}% Untergrundbonus (für den Abbau von Elementen)`, subsoilOff: "kein Untergrundbonus",
  mist: "Dieses LAND ist noch nicht heimgekehrt.", heldBy: "Heimgekehrt, im Besitz von", mine: "Dieses Grundstück gehört dir.", swap: "Dieses LAND im Erbe-Hafen tauschen", swapNote: (fee) => `Du besitzt dieses LAND? Verknüpfe deine Wallet im Erbe-Hafen und tausche es${fee}. Das Grundstück erscheint hier an denselben Koordinaten.`, feeWord: "Gebühr",
  tiers: "Ränge", tierNames: { common: "Gewöhnlich", rare: "Selten", epic: "Episch", legendary: "Legendär", cyber: "Cyber" }, subsoil: "Untergrund",
  tierNote: "Der Rang kommt aus der Seltenheit, die im LAND selbst steht: Diamant, Mythisch und die schwersten Elemente sind Legendär; superschwere Elemente, Gold, Platin und königliche Edelsteine sind Episch; radioaktive Elemente und Edelsteine sind Selten; etwa die Hälfte der Länder ist Gewöhnlich. Cyber-Länder leuchten neon.",
  zones: "Zonen", zonesNote: "Die Viertel der Gründerkarte von Rainbowland. LAND-Token füllen ihre nördlichen Reihen; der Süden wartet auf künftige Länder.", openWater: "Offenes Meer",
  noToken: "Auf diesem Feld gibt es noch keinen LAND-Token. Es gehört zur Karte von Rainbowland; geprägte LAND füllen die nördlichen Reihen, und dieses Land öffnet sich, wenn seine Token kommen.", toPrism: "Prism Hills, das benachbarte Polygon-LAND", getThere: "So kommst du hin",
  getThereNote: (h) => `Rainbowland liegt jenseits des Ozeans. Die Regenbogenbrücke trägt eine Straße und eine Bahn von First Light City zum Bahnhof Rainbowland${h ? `; die Fähre fährt von ${h} zum Regenbogenhafen` : ""}.`,
  youAreIn: (d) => `Du bist in ${d}.`, inRainbowland: "Du bist in Rainbowland.", noRoute: "Von hier gibt es noch keinen Weg.", modes: { walk: "Zu Fuß", car: "Auto", train: "Zug", ferry: "Fähre", plane: "Flugzeug" }, overBridge: (m) => `${m} über die Regenbogenbrücke`,
  noFare: "Nicht genug Tide für die Fahrt.", signIn: "Melde dich an, um zu reisen", arrived: "Willkommen in Rainbowland.", backHome: "Zurück in First Light City.", fareWord: "Fahrpreis", bridgeLabel: "Regenbogenbrücke → First Light City", harbour: "Regenbogenhafen", station: "Bahnhof Rainbowland",
  errors: { session: "Bitte melde dich erneut an.", token: "Dieses LAND ist nicht auf dem Raster.", action: "Etwas ist schiefgelaufen.", network: "Rainbowland antwortet gerade nicht. Versuch es gleich nochmal.", not_owner: "Dieses Grundstück gehört dir nicht mehr.", built: "Auf diesem Grundstück steht ein Gebäude. Verkauf es zuerst an die Immobilienagentur.", taken: "Jemand hat dieses Grundstück gerade genommen. Ziehe ein anderes.", insufficient: "Nicht genug Tide für den Aufpreis.", plot: "Ziehe zuerst ein Grundstück.", pledged: "Dieses Grundstück ist für einen Kredit verpfändet.", auction: "Dieses Grundstück wird versteigert.", field: "Dieses Grundstück ist ein Feld. Ernte und räume es zuerst." },
  tradeTitle: "Verkaufen oder tauschen", sellTitle: "An die Staatskasse verkaufen", sellText: (v) => `Das Grundstück geht an die Staatskasse zurück, du bekommst ${v} auf dein Guthaben (Erbe-Tide: kaufen Land, können nicht weitergeschickt werden).`, sellButton: (v) => `Für ${v} verkaufen`,
  sellConfirm: (v) => `Dieses Grundstück für ${v} an die Staatskasse verkaufen? Das ist endgültig.`, sold: (v) => `Verkauft. ${v} sind auf deinem Guthaben.`, exchangeTitle: "Gegen ein Grundstück auf dem Hauptkontinent tauschen",
  exchangeText: (fee) => `Ein zufälliges freies Grundstück, weit weg von First Light City. Du zahlst ${fee} plus die Differenz, wenn das neue Grundstück mehr wert ist.`, centre: "Auch in First Light City wählen", valueWord: "Wert",
  extra: (v, d) => `Zu zahlender Aufpreis: ${v}${d ? ` + ${d} Geschäftsabgabe` : ""}`, reroll: "Anderes Grundstück", exchangeButton: (v) => `Tauschen (${v} zahlen)`, exchangeConfirm: (a, v) => `Dieses Grundstück gegen ${a} tauschen und ${v} zahlen? Das ist endgültig.`, exchanged: (a) => `Erledigt. ${a} gehört dir.`, noOffer: "Gerade gibt es kein freies Grundstück auf dem Hauptkontinent.",
});
const prismDe = prismLang(rainDe, { title: "Prism Hills", intro: "Der Kontinent des LAND auf Polygon, neben Rainbowland: sanfte Hügel und ein zerklüfteter Hafen, ohne Häuser. Jedes Feld ist ein LAND-NFT. Ein Feld bleibt wilder Hang, bis sein LAND über den Erbe-Hafen heimkehrt; dann wird es ein kleines Grundstück von 1 bis 3 Feldern an derselben Adresse.", still: "Noch wild", search: "Parzelle (x, y) oder Tokennummer", notFound: "Diese Parzelle ist nicht auf dem Raster.", loading: "Prism Hills erhebt sich…", mist: "Wilder Hang: Dieses LAND ist noch nicht heimgekehrt.", swapNote: (fee) => `Du besitzt dieses LAND auf Polygon? Verknüpfe deine Wallet im Erbe-Hafen und tausche es${fee}. Das Grundstück erscheint hier an derselben Adresse.`, feeWord: "Gebühr", sizes: "Grundstücksgrößen", sizeNote: "Die Größe hängt von der Tokennummer ab: etwa sechs von zehn Grundstücken haben ein Feld, drei von zehn zwei Felder, eins von zehn drei Felder.", getThereNote: "Prism Hills liegt neben Rainbowland. Die Fähre fährt vom Regenbogenhafen zum Prism-Hafen, und der Prism-Damm trägt eine Straße und eine Bahn vom Bahnhof Rainbowland.", inPrism: "Du bist in Prism Hills.", arrived: "Willkommen in Prism Hills.", fareWord: "Fahrpreis", harbour: "Prism-Hafen", station: "Bahnhof Prism Hills", causeway: "Prism-Damm → Rainbowland" });

const rainAr = rainLang({
  title: "Rainbowland", intro: "قارة أراضي LAND القديمة، على الخريطة المؤسِّسة لـ Rainbowland. كل خانة هي LAND NFT عند إحداثياتها الخاصة. تنتظر الخانة حتى تعود أرضها عبر ميناء التراث؛ عندها تصبح قطعة عند العنوان نفسه، تتوهج بلون رتبتها. تنمو Rainbowland بالسرعة نفسها التي يعود بها مالكوها.",
  landGrid: "LAND على الشبكة", cameHome: "عادت إلى الوطن", toCome: "ما زالت قادمة", search: "LAND (x, y) أو رقم الرمز", find: "ابحث", notFound: "هذه الأرض ليست على الشبكة.", zoomIn: "تكبير", zoomOut: "تصغير", fit: "القارة كاملة", hint: "اسحب للتحريك، اقرص أو مرّر للتكبير، المس خانة.", loading: "Rainbowland تنهض…", cell: "الخانة",
  token: "الرمز", zone: "المنطقة", rarity: "الندرة", rarityUnknown: "لم تُقرأ بعد", tier: "الرتبة", cells: (k) => (k === 1 ? "خانة أرض واحدة" : `${k} خانات أرض`), valueEarns: "قيمة، تربح كقطعة مشتراة", subsoilOn: (p) => `+${p}% مكافأة باطن الأرض (لاستخراج العناصر)`, subsoilOff: "بلا مكافأة باطن الأرض",
  mist: "هذه الأرض لم تعد إلى الوطن بعد.", heldBy: "عادت إلى الوطن، يملكها", mine: "هذه القطعة لك.", swap: "بادل هذه الأرض في ميناء التراث", swapNote: (fee) => `تملك هذه الأرض؟ اربط محفظتك في ميناء التراث وبادلها${fee}. تظهر القطعة هنا عند الإحداثيات نفسها.`, feeWord: "الرسوم",
  tiers: "الرتب", tierNames: { common: "شائعة", rare: "نادرة", epic: "ملحمية", legendary: "أسطورية", cyber: "سايبر" }, subsoil: "باطن الأرض",
  tierNote: "الرتبة تأتي من الندرة المكتوبة في الأرض نفسها: الماس والأسطوري وأثقل العناصر أسطورية؛ والعناصر فائقة الثقل والذهب والبلاتين والأحجار الملكية ملحمية؛ والعناصر المشعة والأحجار الكريمة نادرة؛ ونحو نصف الأراضي شائعة. أراضي السايبر تتوهج بالنيون.",
  zones: "المناطق", zonesNote: "أحياء الخريطة المؤسِّسة لـ Rainbowland. رموز LAND تملأ صفوفها الشمالية؛ والجنوب ينتظر أراضي المستقبل.", openWater: "بحر مفتوح",
  noToken: "لا يوجد رمز LAND على هذه الخانة بعد. إنها جزء من خريطة Rainbowland؛ والأراضي المسكوكة تملأ الصفوف الشمالية، وتُفتح هذه الأرض حين تصل رموزها.", toPrism: "Prism Hills، أرض Polygon المجاورة", getThere: "كيف تصل",
  getThereNote: (h) => `تقع Rainbowland وراء المحيط. جسر قوس قزح يحمل طريقًا وسكة حديد من مدينة النور الأول إلى محطة Rainbowland${h ? `؛ والعبّارة تنطلق من ${h} إلى ميناء قوس قزح` : ""}.`,
  youAreIn: (d) => `أنت في ${d}.`, inRainbowland: "أنت في Rainbowland.", noRoute: "لا طريق من هنا بعد.", modes: { walk: "مشيًا", car: "سيارة", train: "قطار", ferry: "عبّارة", plane: "طائرة" }, overBridge: (m) => `${m} عبر جسر قوس قزح`,
  noFare: "لا توجد Tide كافية للأجرة.", signIn: "سجّل الدخول لتسافر", arrived: "أهلًا بك في Rainbowland.", backHome: "عدت إلى مدينة النور الأول.", fareWord: "الأجرة", bridgeLabel: "جسر قوس قزح ← مدينة النور الأول", harbour: "ميناء قوس قزح", station: "محطة Rainbowland",
  errors: { session: "يُرجى تسجيل الدخول مرة أخرى.", token: "هذه الأرض ليست على الشبكة.", action: "حدث خطأ ما.", network: "Rainbowland لا تستجيب الآن. حاول بعد قليل.", not_owner: "هذه القطعة لم تعد لك.", built: "على هذه القطعة مبنى. بعه للوكالة العقارية أولًا.", taken: "أخذ أحدهم هذه القطعة للتو. اسحب غيرها.", insufficient: "لا توجد Tide كافية للفرق.", plot: "اسحب قطعة أولًا.", pledged: "هذه القطعة مرهونة لقرض.", auction: "هذه القطعة في المزاد.", field: "هذه القطعة حقل. احصده وأخلِه أولًا." },
  tradeTitle: "بِع أو بادل", sellTitle: "بِع لخزينة الدولة", sellText: (v) => `تعود القطعة إلى خزينة الدولة، وتحصل على ${v} في رصيدك (Tide التراث: تشتري الأرض، ولا تُرسل لغيرك).`, sellButton: (v) => `بِع مقابل ${v}`,
  sellConfirm: (v) => `بيع هذه القطعة لخزينة الدولة مقابل ${v}؟ لا يمكن التراجع.`, sold: (v) => `بِيعت. ${v} في رصيدك.`, exchangeTitle: "بادل بقطعة في القارة الرئيسية",
  exchangeText: (fee) => `قطعة شاغرة عشوائية، بعيدًا عن مدينة النور الأول. تدفع ${fee} إضافة إلى الفرق إن كانت القطعة الجديدة أغلى.`, centre: "اختر في مدينة النور الأول أيضًا", valueWord: "قيمة",
  extra: (v, d) => `فرق للدفع: ${v}${d ? ` + ${d} رسم صفقة` : ""}`, reroll: "قطعة أخرى", exchangeButton: (v) => `بادل (ادفع ${v})`, exchangeConfirm: (a, v) => `مبادلة هذه القطعة بـ ${a} ودفع ${v}؟ لا يمكن التراجع.`, exchanged: (a) => `تم. ${a} أصبحت لك.`, noOffer: "لا قطعة شاغرة في القارة الرئيسية الآن.",
});
const prismAr = prismLang(rainAr, { title: "Prism Hills", intro: "قارة LAND على Polygon، بجوار Rainbowland: تلال متموجة وميناء متعرج، بلا منازل. كل خانة هي LAND NFT. تبقى الخانة سفحًا بريًا حتى تعود أرضها عبر ميناء التراث؛ عندها تصبح قطعة صغيرة من 1 إلى 3 خانات عند العنوان نفسه.", still: "ما زالت برية", search: "القطعة (x, y) أو رقم الرمز", notFound: "هذه القطعة ليست على الشبكة.", loading: "Prism Hills تنهض…", mist: "سفح بري: هذه الأرض لم تعد بعد.", swapNote: (fee) => `تملك هذه الأرض على Polygon؟ اربط محفظتك في ميناء التراث وبادلها${fee}. تظهر القطعة هنا عند العنوان نفسه.`, feeWord: "الرسوم", sizes: "أحجام القطع", sizeNote: "الحجم يحدده رقم الرمز: نحو ست من كل عشر قطع خانة واحدة، وثلاث من عشر خانتان، وواحدة من عشر ثلاث خانات.", getThereNote: "تقع Prism Hills بجوار Rainbowland. العبّارة تبحر من ميناء قوس قزح إلى ميناء Prism، وجسر Prism البري يحمل طريقًا وسكة حديد من محطة Rainbowland.", inPrism: "أنت في Prism Hills.", arrived: "أهلًا بك في Prism Hills.", fareWord: "الأجرة", harbour: "ميناء Prism", station: "محطة Prism Hills", causeway: "جسر Prism البري ← Rainbowland" });

const rainRegistry: Partial<Record<Language, RainbowStrings>> = { en, vi: rainVi, zh: rainZh, id: rainId, fr: rainFr, bg: rainBg, it: rainIt, de: rainDe, ar: rainAr };
const prismRegistry: Partial<Record<Language, PrismStrings>> = { en: prismEn, vi: prismVi, zh: prismZh, id: prismId, fr: prismFr, bg: prismBg, it: prismIt, de: prismDe, ar: prismAr };
export const rainbowStrings = (l: Language): RainbowStrings => rainRegistry[l] ?? en;
export const prismStrings = (l: Language): PrismStrings => prismRegistry[l] ?? prismEn;
