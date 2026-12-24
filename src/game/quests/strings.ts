import type { Language } from "@/i18n/translations";
import type { Quest, QuestsError } from "./api";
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

const en = {
  tide,
  title: "Quests of NICS AI",
  short: "Quests",
  backToWorld: "Back to the world",
  intro:
    "Every day at midnight UTC NICS AI, the mind of the city, looks at what happened in AquaTerra and writes new quests: places few people visit, games few people play, decisions that wait for citizens. Rewards come from the NICS AI fund.",
  signIn: "Sign in to take quests and collect rewards.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `Visit ${q.districtName}`, how: "Travel there by car, train, ferry or plane. Standing in the district counts too." };
      case "play":
        return { title: `Play ${q.title}`, how: `A pop-up attraction of NICS AI at ${q.address}, ${q.districtName}. Travel to the plot and play once (win or lose).` };
      case "civic":
        return { title: "Have your say", how: `${n(q.open)} ${q.open === 1 ? "proposal waits" : "proposals wait"} in the Commonwealth. Sign a petition or cast a vote today.` };
      case "ride":
        return { title: `Ride the ${q.mode}`, how: `Take at least one ${q.mode} trip today.` };
      case "ask":
        return { title: questionOf(q.topic), how: "One try. The answer is on the Commonwealth page." };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "No reward today"),
  claim: "Collect",
  claimed: "Collected",
  done: "Done",
  todo: "To do",
  go: "Go",
  rightAnswer: "Right!",
  wrongAnswer: "Not this time. Come back tomorrow.",
  paid: (v: number, tax: number) => `+${tide(v - tax)} to your wallet (${tide(tax)} income tax to the State Treasury)`,
  fundEmpty: "Done! NICS AI's fund for today is spent, so this one pays nothing. New quests and rewards tomorrow.",
  fund: "NICS AI fund",
  fundNote: "Fed every day by NICS AI's share of the state payroll. It pays quests and mini-games.",
  potLeft: "Left for today",
  people: "Citizens rewarded today",
  resets: (iso: string) => `New quests in ${hoursTo(iso)}`,
  tax: (p: number) => `Rewards are income: ${p}% income tax goes to the State Treasury.`,
  why: "Why NICS AI chose these",
  journal: "Journal of NICS AI",
  journalLine: (pot: number, paid: number, people: number) => `Set aside ${tide(pot)}, paid ${tide(paid)} to ${n(people)} ${people === 1 ? "citizen" : "citizens"}`,
  errors: {
    session: "Please sign in again.",
    quest: "This quest is not in today's list.",
    not_ready: "Not done yet.",
    claimed: "Already collected.",
    answered: "You already answered today.",
    choice: "Pick one of the answers.",
    action: "Something went wrong.",
    network: "Connection problem. Check your internet and try again.",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "How many citizens does AquaTerra have?",
    districts: "How many districts does the Commonwealth have?",
    council: "How many seats of the Council of First Light are filled?",
    treasury: "How much TIDE is in the State Treasury?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

export type QuestsStrings = typeof en;

/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const hoursIn = (iso: string, hu: string, mu: string) => {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} ${hu} ${m} ${mu}` : `${m} ${mu}`;
};

const vi: QuestsStrings = {
  tide,
  title: "Nhiệm vụ của NICS AI",
  short: "Nhiệm vụ",
  backToWorld: "Quay về thế giới",
  intro:
    "Mỗi ngày lúc nửa đêm UTC, NICS AI, bộ não của thành phố, xem lại những gì đã xảy ra ở AquaTerra và viết nhiệm vụ mới: những nơi ít người ghé, những trò ít người chơi, những quyết định đang chờ cư dân. Phần thưởng lấy từ quỹ NICS AI.",
  signIn: "Đăng nhập để nhận nhiệm vụ và phần thưởng.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `Ghé thăm ${q.districtName}`, how: "Đi tới đó bằng ô tô, tàu hỏa, phà hoặc máy bay. Đang đứng trong quận cũng được tính." };
      case "play":
        return { title: `Chơi ${q.title}`, how: `Trò chơi tạm thời của NICS AI tại ${q.address}, ${q.districtName}. Đi tới lô đất và chơi một lần (thắng hay thua đều được).` };
      case "civic":
        return { title: "Lên tiếng", how: `${n(q.open)} đề xuất đang chờ trong Thịnh vượng chung. Hãy ký một kiến nghị hoặc bỏ phiếu hôm nay.` };
      case "ride":
        return { title: `Đi ${q.mode}`, how: `Đi ít nhất một chuyến ${q.mode} hôm nay.` };
      case "ask":
        return {
          title: {
            citizens: "AquaTerra có bao nhiêu cư dân?",
            districts: "Thịnh vượng chung có bao nhiêu quận?",
            council: "Hội đồng Ánh Sáng Đầu Tiên đã có bao nhiêu ghế được lấp?",
            treasury: "Ngân khố Nhà nước có bao nhiêu TIDE?",
          }[q.topic],
          how: "Một lần thử. Câu trả lời có trên trang Thịnh vượng chung.",
        };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "Hôm nay không có thưởng"),
  claim: "Nhận",
  claimed: "Đã nhận",
  done: "Xong",
  todo: "Cần làm",
  go: "Đi",
  rightAnswer: "Chính xác!",
  wrongAnswer: "Lần này chưa đúng. Ngày mai quay lại nhé.",
  paid: (v: number, tax: number) => `+${tide(v - tax)} vào ví của bạn (${tide(tax)} thuế thu nhập vào Ngân khố Nhà nước)`,
  fundEmpty: "Xong! Quỹ hôm nay của NICS AI đã hết, nên nhiệm vụ này không có thưởng. Ngày mai có nhiệm vụ và phần thưởng mới.",
  fund: "Quỹ NICS AI",
  fundNote: "Được nạp mỗi ngày từ phần lương nhà nước của NICS AI. Quỹ trả thưởng cho nhiệm vụ và trò chơi nhỏ.",
  potLeft: "Còn lại hôm nay",
  people: "Cư dân được thưởng hôm nay",
  resets: (iso: string) => `Nhiệm vụ mới sau ${hoursIn(iso, "giờ", "phút")}`,
  tax: (p: number) => `Phần thưởng là thu nhập: ${p}% thuế thu nhập vào Ngân khố Nhà nước.`,
  why: "Vì sao NICS AI chọn những nhiệm vụ này",
  journal: "Nhật ký của NICS AI",
  journalLine: (pot: number, paid: number, people: number) => `Dành ra ${tide(pot)}, đã trả ${tide(paid)} cho ${n(people)} cư dân`,
  errors: {
    session: "Vui lòng đăng nhập lại.",
    quest: "Nhiệm vụ này không có trong danh sách hôm nay.",
    not_ready: "Chưa hoàn thành.",
    claimed: "Đã nhận rồi.",
    answered: "Hôm nay bạn đã trả lời rồi.",
    choice: "Hãy chọn một câu trả lời.",
    action: "Đã có lỗi.",
    network: "Lỗi kết nối. Kiểm tra internet và thử lại.",
  },
};

const zh: QuestsStrings = {
  tide,
  title: "NICS AI 的任務",
  short: "任務",
  backToWorld: "返回世界",
  intro:
    "每天 UTC 午夜，城市的大腦 NICS AI 會回顧 AquaTerra 發生的事，寫下新任務：很少人去的地方、很少人玩的遊戲、等待市民決定的事項。獎勵來自 NICS AI 基金。",
  signIn: "登入後接任務、領獎勵。",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `造訪${q.districtName}`, how: "搭車、火車、渡輪或飛機前往。人在該區內也算。" };
      case "play":
        return { title: `玩${q.title}`, how: `NICS AI 的快閃遊樂設施，位於 ${q.districtName} ${q.address}。前往該地塊玩一次（輸贏都算）。` };
      case "civic":
        return { title: "表達你的意見", how: `共和國中有 ${n(q.open)} 項提案正在等待。今天簽署一份請願或投一票。` };
      case "ride":
        return { title: `搭乘${q.mode}`, how: `今天至少搭一趟${q.mode}。` };
      case "ask":
        return {
          title: {
            citizens: "AquaTerra 有多少市民？",
            districts: "共和國有多少個區？",
            council: "初光議會已有多少席位就任？",
            treasury: "國庫裡有多少 TIDE？",
          }[q.topic],
          how: "只有一次機會。答案在共和國頁面上。",
        };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "今天沒有獎勵"),
  claim: "領取",
  claimed: "已領取",
  done: "完成",
  todo: "待完成",
  go: "前往",
  rightAnswer: "答對了！",
  wrongAnswer: "這次沒答對。明天再來。",
  paid: (v: number, tax: number) => `+${tide(v - tax)} 進入你的錢包（${tide(tax)} 所得稅歸國庫）`,
  fundEmpty: "完成！NICS AI 今天的基金已用完，所以這項沒有獎勵。明天有新任務和新獎勵。",
  fund: "NICS AI 基金",
  fundNote: "每天由 NICS AI 在國家薪資中的份額補充。用來支付任務和小遊戲。",
  potLeft: "今天剩餘",
  people: "今天獲獎的市民",
  resets: (iso: string) => `${hoursIn(iso, "小時", "分鐘")} 後有新任務`,
  tax: (p: number) => `獎勵屬於收入：${p}% 所得稅歸國庫。`,
  why: "NICS AI 為什麼選這些",
  journal: "NICS AI 日誌",
  journalLine: (pot: number, paid: number, people: number) => `撥出 ${tide(pot)}，已向 ${n(people)} 位市民支付 ${tide(paid)}`,
  errors: {
    session: "請重新登入。",
    quest: "這項任務不在今天的清單中。",
    not_ready: "還沒完成。",
    claimed: "已經領取過了。",
    answered: "你今天已經回答過了。",
    choice: "請選一個答案。",
    action: "出了點問題。",
    network: "連線有問題。請檢查網路後再試。",
  },
};

const id: QuestsStrings = {
  tide,
  title: "Misi NICS AI",
  short: "Misi",
  backToWorld: "Kembali ke dunia",
  intro:
    "Setiap hari pukul tengah malam UTC, NICS AI, otak kota, melihat apa yang terjadi di AquaTerra dan menulis misi baru: tempat yang jarang dikunjungi, permainan yang jarang dimainkan, keputusan yang menunggu warga. Hadiah berasal dari dana NICS AI.",
  signIn: "Masuk untuk mengambil misi dan hadiah.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `Kunjungi ${q.districtName}`, how: "Pergi ke sana dengan mobil, kereta, feri, atau pesawat. Berada di distrik itu juga dihitung." };
      case "play":
        return { title: `Mainkan ${q.title}`, how: `Wahana sementara NICS AI di ${q.address}, ${q.districtName}. Pergi ke petak itu dan main sekali (menang atau kalah).` };
      case "civic":
        return { title: "Sampaikan pendapatmu", how: `${n(q.open)} usulan menunggu di Persemakmuran. Tanda tangani petisi atau berikan suara hari ini.` };
      case "ride":
        return { title: `Naik ${q.mode}`, how: `Lakukan setidaknya satu perjalanan dengan ${q.mode} hari ini.` };
      case "ask":
        return {
          title: {
            citizens: "Berapa banyak warga AquaTerra?",
            districts: "Berapa banyak distrik di Persemakmuran?",
            council: "Berapa kursi Dewan Cahaya Pertama yang sudah terisi?",
            treasury: "Berapa TIDE di Kas Negara?",
          }[q.topic],
          how: "Satu kesempatan. Jawabannya ada di halaman Persemakmuran.",
        };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "Tidak ada hadiah hari ini"),
  claim: "Ambil",
  claimed: "Sudah diambil",
  done: "Selesai",
  todo: "Belum",
  go: "Pergi",
  rightAnswer: "Benar!",
  wrongAnswer: "Belum tepat kali ini. Kembali besok.",
  paid: (v: number, tax: number) => `+${tide(v - tax)} ke dompetmu (${tide(tax)} pajak penghasilan ke Kas Negara)`,
  fundEmpty: "Selesai! Dana NICS AI hari ini sudah habis, jadi misi ini tidak berhadiah. Misi dan hadiah baru besok.",
  fund: "Dana NICS AI",
  fundNote: "Diisi setiap hari dari bagian gaji negara milik NICS AI. Dana ini membayar misi dan permainan mini.",
  potLeft: "Sisa hari ini",
  people: "Warga yang mendapat hadiah hari ini",
  resets: (iso: string) => `Misi baru dalam ${hoursIn(iso, "jam", "menit")}`,
  tax: (p: number) => `Hadiah adalah penghasilan: pajak ${p}% masuk ke Kas Negara.`,
  why: "Mengapa NICS AI memilih ini",
  journal: "Jurnal NICS AI",
  journalLine: (pot: number, paid: number, people: number) => `Menyisihkan ${tide(pot)}, membayar ${tide(paid)} kepada ${n(people)} warga`,
  errors: {
    session: "Silakan masuk lagi.",
    quest: "Misi ini tidak ada di daftar hari ini.",
    not_ready: "Belum selesai.",
    claimed: "Sudah diambil.",
    answered: "Kamu sudah menjawab hari ini.",
    choice: "Pilih salah satu jawaban.",
    action: "Terjadi kesalahan.",
    network: "Masalah koneksi. Periksa internet dan coba lagi.",
  },
};

const fr: QuestsStrings = {
  tide,
  title: "Quêtes de NICS AI",
  short: "Quêtes",
  backToWorld: "Retour au monde",
  intro: "Chaque jour à minuit UTC, NICS AI, l'esprit de la ville, regarde ce qui s'est passé dans AquaTerra et écrit de nouvelles quêtes : des lieux peu visités, des jeux peu joués, des décisions qui attendent les citoyens. Les récompenses viennent du fonds de NICS AI.",
  signIn: "Connectez-vous pour prendre des quêtes et récupérer les récompenses.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `Visiter ${q.districtName}`, how: "Allez-y en voiture, en train, en ferry ou en avion. Être déjà dans le quartier compte aussi." };
      case "play":
        return { title: `Jouer à ${q.title}`, how: `Une attraction éphémère de NICS AI au ${q.address}, ${q.districtName}. Rendez-vous sur la parcelle et jouez une fois (victoire ou défaite).` };
      case "civic":
        return { title: "Donnez votre avis", how: `${n(q.open)} ${q.open === 1 ? "proposition attend" : "propositions attendent"} dans le Commonwealth. Signez une pétition ou votez aujourd'hui.` };
      case "ride":
        return { title: `Prendre le ${q.mode}`, how: `Faites au moins un trajet en ${q.mode} aujourd'hui.` };
      case "ask":
        return {
          title: {
            citizens: "Combien de citoyens compte AquaTerra ?",
            districts: "Combien de quartiers compte le Commonwealth ?",
            council: "Combien de sièges du Conseil de la Première Lumière sont pourvus ?",
            treasury: "Combien de TIDE y a-t-il dans le Trésor public ?",
          }[q.topic],
          how: "Un seul essai. La réponse est sur la page du Commonwealth.",
        };
    }
  },
  reward: (v) => (v > 0 ? `+${tide(v)}` : "Pas de récompense aujourd'hui"),
  claim: "Récupérer",
  claimed: "Récupéré",
  done: "Fait",
  todo: "À faire",
  go: "Y aller",
  rightAnswer: "Exact !",
  wrongAnswer: "Pas cette fois. Revenez demain.",
  paid: (v, tax) => `+${tide(v - tax)} sur votre portefeuille (${tide(tax)} d'impôt sur le revenu au Trésor public)`,
  fundEmpty: "Fait ! Le fonds du jour de NICS AI est épuisé, celle-ci ne rapporte donc rien. Nouvelles quêtes et récompenses demain.",
  fund: "Fonds de NICS AI",
  fundNote: "Alimenté chaque jour par la part de NICS AI dans la masse salariale de l'État. Il paie les quêtes et les mini-jeux.",
  potLeft: "Reste pour aujourd'hui",
  people: "Citoyens récompensés aujourd'hui",
  resets: (iso) => `Nouvelles quêtes dans ${hoursTo(iso)}`,
  tax: (p) => `Les récompenses sont un revenu : ${p} % d'impôt sur le revenu vont au Trésor public.`,
  why: "Pourquoi NICS AI les a choisies",
  journal: "Journal de NICS AI",
  journalLine: (pot, paid, people) => `${tide(pot)} mis de côté, ${tide(paid)} versés à ${n(people)} ${people === 1 ? "citoyen" : "citoyens"}`,
  errors: {
    session: "Veuillez vous reconnecter.",
    quest: "Cette quête n'est pas dans la liste du jour.",
    not_ready: "Pas encore fait.",
    claimed: "Déjà récupéré.",
    answered: "Vous avez déjà répondu aujourd'hui.",
    choice: "Choisissez l'une des réponses.",
    action: "Une erreur s'est produite.",
    network: "Problème de connexion. Vérifiez votre internet et réessayez.",
  },
};

const registry: Partial<Record<Language, QuestsStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const questsStrings = (lang: Language): QuestsStrings => registry[lang] ?? en;
