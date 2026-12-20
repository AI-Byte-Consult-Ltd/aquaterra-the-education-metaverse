import type { Language } from "@/i18n/translations";

const en = {
  label: "Tour",
  stepOf: (i: number, n: number) => `${i} of ${n}`,
  next: "Next",
  back: "Back",
  skip: "Skip tour",
  done: "Start exploring",
  close: "Close tour",
  steps: {
    drop: {
      title: "This glowing drop is you",
      body: "You stand in your home district. Wherever you go, the drop goes with you. Tap the chip at the bottom left any time to find yourself.",
      action: "Show me",
    },
    plot: {
      title: "Every piece of land is a plot",
      body: "Land and water are split into plots, each with its own address. Tap any plot to see its size, climate, view and price. Search an address at the top.",
    },
    buy: {
      title: "Buy land for Tide",
      body: (balance: string | null) =>
        `${balance ? `You hold ${balance} TIDE. ` : ""}You can buy a free plot in the district where you stand: tap it, then Buy. Your land earns Tide every day; collect it in your wallet.`,
      action: "Open wallet",
    },
    build: {
      title: "Build on your plot",
      body: "Tap a plot you own and press Open plot. Start with a foundation, then grow to 10, 30 and 60 floors. A permit fee goes to the treasury; taller buildings earn more.",
    },
    travel: {
      title: "Travel the world",
      body: "To buy land elsewhere, travel there. Tap a station, harbour or airport and pick a car, train, ferry or plane. Fares are paid in Tide, and a travel tax goes to the treasury.",
    },
    goal: {
      title: "Your goal: reach Terra Incognita",
      body: "Far in the west, beyond the strait, lies uncharted land under a mist. Grow from Settler to Builder: buy land, build, and help the whole city bridge the strait. The first explorers will name its coasts.",
      action: "See the bridge",
    },
  },
};

export type TourStrings = typeof en;

const vi: TourStrings = {
  label: "Hướng dẫn",
  stepOf: (i: number, n: number) => `${i} / ${n}`,
  next: "Tiếp",
  back: "Quay lại",
  skip: "Bỏ qua hướng dẫn",
  done: "Bắt đầu khám phá",
  close: "Đóng hướng dẫn",
  steps: {
    drop: { title: "Giọt sáng này chính là bạn", body: "Bạn đang đứng ở khu nhà của mình. Bạn đi đâu, giọt sáng đi theo đó. Chạm vào nút ở góc dưới bên trái bất cứ lúc nào để tìm lại mình.", action: "Cho tôi xem" },
    plot: { title: "Mỗi mảnh đất là một ô đất", body: "Đất liền và mặt nước được chia thành các ô, mỗi ô có địa chỉ riêng. Chạm vào ô bất kỳ để xem diện tích, khí hậu, tầm nhìn và giá. Tìm địa chỉ ở thanh trên cùng." },
    buy: { title: "Mua đất bằng Tide", body: (balance: string | null) => `${balance ? `Bạn có ${balance} TIDE. ` : ""}Bạn có thể mua ô đất trống trong khu bạn đang đứng: chạm vào ô, rồi nhấn Mua. Đất của bạn sinh Tide mỗi ngày; nhận trong ví.`, action: "Mở ví" },
    build: { title: "Xây trên đất của bạn", body: "Chạm vào ô đất của bạn và nhấn Mở ô đất. Bắt đầu bằng móng nhà, rồi lên 10, 30 và 60 tầng. Phí giấy phép vào ngân khố; nhà càng cao càng sinh lời." },
    travel: { title: "Du lịch khắp thế giới", body: "Muốn mua đất nơi khác, hãy đến đó. Chạm vào nhà ga, bến cảng hoặc sân bay và chọn ô tô, tàu hỏa, phà hoặc máy bay. Vé trả bằng Tide, thuế du lịch vào ngân khố." },
    goal: { title: "Mục tiêu: đến Terra Incognita", body: "Xa về phía tây, bên kia eo biển, là vùng đất chưa ai khám phá dưới làn sương. Từ Người định cư trở thành Nhà xây dựng: mua đất, xây nhà và giúp cả thành phố bắc cầu qua eo biển. Những nhà thám hiểm đầu tiên sẽ đặt tên cho bờ biển của nó.", action: "Xem cây cầu" },
  },
};

const zh: TourStrings = {
  label: "導覽",
  stepOf: (i: number, n: number) => `${i} / ${n}`,
  next: "下一步",
  back: "上一步",
  skip: "略過導覽",
  done: "開始探索",
  close: "關閉導覽",
  steps: {
    drop: { title: "這顆發光的水滴就是你", body: "你正站在自己的家鄉城區。你走到哪裡，水滴就跟到哪裡。隨時點左下角的按鈕就能找到自己。", action: "帶我看看" },
    plot: { title: "每一塊地都是一個地塊", body: "陸地和水面被分成地塊，每塊都有自己的地址。點任何地塊即可查看面積、氣候、景觀與價格。也可以在上方搜尋地址。" },
    buy: { title: "用 Tide 買地", body: (balance: string | null) => `${balance ? `你持有 ${balance} TIDE。` : ""}你可以購買所在城區的空地：點一下地塊，再按購買。你的土地每天都會產生 Tide，在錢包領取。`, action: "打開錢包" },
    build: { title: "在你的土地上建造", body: "點你擁有的地塊，按「打開地塊」。先打地基，再蓋到 10、30、60 層。許可費歸國庫；建築越高，收益越多。" },
    travel: { title: "環遊世界", body: "想在別處買地，就要先去那裡。點車站、港口或機場，選擇汽車、火車、渡輪或飛機。車資用 Tide 支付，旅遊稅歸國庫。" },
    goal: { title: "你的目標：抵達 Terra Incognita", body: "遙遠的西方、海峽的另一頭，有一片籠罩在迷霧中的未知之地。從拓荒者成長為建造者：買地、建造，幫助整座城市跨越海峽。最早的探險家將為它的海岸命名。", action: "看看大橋" },
  },
};

const id: TourStrings = {
  label: "Tur",
  stepOf: (i: number, n: number) => `${i} dari ${n}`,
  next: "Lanjut",
  back: "Kembali",
  skip: "Lewati tur",
  done: "Mulai menjelajah",
  close: "Tutup tur",
  steps: {
    drop: { title: "Tetesan bercahaya ini adalah kamu", body: "Kamu berdiri di distrik rumahmu. Ke mana pun kamu pergi, tetesan ikut. Ketuk tombol di kiri bawah kapan saja untuk menemukan dirimu.", action: "Tunjukkan" },
    plot: { title: "Setiap bidang tanah adalah lahan", body: "Daratan dan perairan dibagi menjadi lahan, masing-masing punya alamat. Ketuk lahan mana saja untuk melihat luas, iklim, pemandangan, dan harga. Cari alamat di bagian atas." },
    buy: { title: "Beli tanah dengan Tide", body: (balance: string | null) => `${balance ? `Kamu punya ${balance} TIDE. ` : ""}Kamu bisa membeli lahan kosong di distrik tempatmu berdiri: ketuk lahannya, lalu Beli. Tanahmu menghasilkan Tide setiap hari; ambil di dompetmu.`, action: "Buka dompet" },
    build: { title: "Bangun di lahanmu", body: "Ketuk lahan milikmu dan tekan Buka lahan. Mulai dari fondasi, lalu naik ke 10, 30, dan 60 lantai. Biaya izin masuk kas negara; gedung lebih tinggi menghasilkan lebih banyak." },
    travel: { title: "Jelajahi dunia", body: "Untuk membeli tanah di tempat lain, pergilah ke sana. Ketuk stasiun, pelabuhan, atau bandara dan pilih mobil, kereta, feri, atau pesawat. Tarif dibayar dengan Tide, dan pajak perjalanan masuk kas negara." },
    goal: { title: "Tujuanmu: mencapai Terra Incognita", body: "Jauh di barat, di seberang selat, ada negeri tak terpetakan di balik kabut. Tumbuh dari Pemukim menjadi Pembangun: beli tanah, bangun, dan bantu seluruh kota menjembatani selat. Para penjelajah pertama akan menamai pantainya.", action: "Lihat jembatan" },
  },
};

/** Languages without a translation fall back to English. */
const registry: Partial<Record<Language, TourStrings>> = { en, vi, zh, id };

export const tourStrings = (lang: Language): TourStrings => registry[lang] ?? en;
