import type { ContestStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

/** Prizes of the Season of Tides Cup (2026-12-18). Paid from the AquaTerra Reserve after the season ends. */
export const CONTEST_PRIZES = [
  { place: 1, medal: "🥇", tide: 10000, plots: 3 },
  { place: 2, medal: "🥈", tide: 5000, plots: 2 },
  { place: 3, medal: "🥉", tide: 2500, plots: 1 },
] as const;
/** Highest price of a prize plot the winner may pick, TIDE. */
export const PRIZE_PLOT_MAX = 2000;

export const tr: ContestStrings = {
  n,
  title: "Sezon Kupası",
  short: "Sezon Kupası",
  kicker: "Katılım ücretsiz · ilk 3 kazanır",
  headline: "Gelgitler Sezonu Kupası",
  intro:
    "AquaTerra'nın ilk yarışması. Sezonu oyna: çiftçilik yap, balık tut, hazine kaz, yolculuk et, arazi al ve inşa et. Biten her sezon görevi ve her günlük giriş XP'dir. Sezon bitince en çok XP'ye sahip üç sakin TIDE ve arsa kazanır.",
  endsIn: (s: string) => `Bitişe ${s}`,
  ended: "Sezon bitti. Kazananlar 3 gün içinde açıklanır.",
  prize: (tide: number, plots: number) => `${n(tide)} TIDE + ${plots} arsa`,
  place: (p: number): string => (p === 1 ? "1. sıra" : p === 2 ? "2. sıra" : "3. sıra"),
  plotNote: (max: number) => `Ödül arsaları: kazanan, fiyatı en fazla ${n(max)} TIDE olan herhangi bir boş kara arsasını seçer.`,
  howTitle: "Nasıl katılırsın",
  how: [
    "Giriş yap ve Sezon Bileti'ni aç. Günlük girişi bir kez yap: katıldın.",
    "Sezon görevlerini bitir: hasatlar, avlar, kıyı yürüyüşleri, kazılar, yolculuklar, arsa alımları, satışlar, müze setleri, hazineler.",
    "Her gün giriş yap: her günlük giriş XP kazandırır.",
    "Aşağıdaki sıralamayı izle. Sezon Bileti sayfasındaki canlı listenin aynısıdır.",
  ],
  rulesTitle: "Kurallar",
  rules: [
    "Katılım ücretsizdir. Katılmak ya da kazanmak için satın alma gerekmez.",
    "Puan = yalnızca sezon XP'si. Altın Bilet ve satın alınan TIDE XP eklemez; her görev, yeni gelen her sakinin aldığı 1.000 TIDE ile yapılabilir.",
    "Eşitlikte önce Kariyer rütbesi yüksek olan, sonra daha önce katılan sakin kazanır.",
    "Kişi başına bir hesap. AquaTerra ekibinin hesapları oynar ama ödül almaz: ödül sıradaki sakine geçer. Botlar ve çoklu hesaplar diskalifiye edilir.",
    "Ödüller, sezon bittikten sonra 3 gün içinde AquaTerra Rezervi'nden verilir. Ödüller oyun içi TIDE ve arsalardır; nakit karşılığı yoktur.",
    "Kazananlar AquaTerra haber kanalında ve Threads'te açıklanır.",
    "Google, Apple ve Microsoft bu yarışmanın sponsoru değildir ve yarışmayla ilgileri yoktur.",
  ],
  leadersTitle: "Canlı sıralama",
  noLeaders: "Henüz kimse giriş yapmadı. İlk sen ol.",
  xp: (x: number) => `${n(x)} XP`,
  you: (x: number) => `Puanın: ${n(x)} XP`,
  toSeason: "Sezon Bileti'ni aç",
  toMap: "Haritada arazi bul",
  toWallet: "TIDE al",
  plotsTitle: "Arazi neden önemli",
  plots:
    "Arsalar oyunun kalbidir. Satın alınan iki arsa bir sezon görevini bitirir, her arsa günde fiyatının %1'ini kazandırır, üzerindeki evler ve çiftlikler de semtini haftalık Semt Sıralaması'nda yükseltir.",
};
