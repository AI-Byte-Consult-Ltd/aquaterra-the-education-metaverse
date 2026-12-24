import type { HuntError, Heat } from "./api";
import type { HuntStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const dur = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} sa ${m} dk` : m ? `${m} dk ${s % 60} sn` : `${s % 60} sn`;
};

export const tr: HuntStrings = {
  n,
  dur,
  title: "NICS Hazine Avı",
  short: "Hazine Avı",
  intro:
    "NICS şehrin bir arsasına hazine sakladı. Bilet al, semte git ve kaz. Her kazı ne kadar yakın olduğunu söyler ve yönü gösterir. Hazineyi ilk çıkaran, tüm ödül havuzunu ve Deniz Müzesi için nadir bir NICS yadigârını alır.",
  signIn: "Ava katılmak için giriş yap",
  hiddenIn: "Hazinenin saklı olduğu semt",
  prize: "Ödül",
  pool: (pool: number, base: number) => `Biletlerden ${n(pool)} + Rezerv'den ${n(base)}`,
  endsIn: (s: string) => `Bitişe ${s}`,
  nextIn: (s: string) => `Sonraki av ${s} sonra`,
  hunters: (h: number, d: number) => `${h} avcı · ${d} kazı`,
  ticket: (price: number, digs: number) => `Bilet al · ${n(price)} TIDE · ${digs} kazı`,
  tickets: (have: number, max: number) => `Bilet ${have}/${max}`,
  digsLeft: (d: number) => `${d} kazı kaldı`,
  free: (v: number) => `${n(v)} TIDE serbest`,
  youAreIn: (d: string) => `Bulunduğun semt: ${d}`,
  away: (d: string) => `Kazmak için şu semte git: ${d}`,
  goThere: "Haritada oraya git",
  tapPlot: "Nerede kazacağını seçmek için haritada bir arsaya dokun.",
  dig: "Burada kaz",
  plotNo: (id: number) => `Arsa #${id}`,
  heat: { found: "Hazine!", hot: "Sıcak", warm: "Ilık", cool: "Serin", cold: "Soğuk" } satisfies Record<Heat, string>,
  heatIcon: { found: "💎", hot: "🔥", warm: "☀️", cool: "💧", cold: "❄️" } satisfies Record<Heat, string>,
  dirName: { n: "kuzey", ne: "kuzeydoğu", e: "doğu", se: "güneydoğu", s: "güney", sw: "güneybatı", w: "batı", nw: "kuzeybatı", "": "" } as Record<string, string>,
  digToast: (heat: string, dir: string) => (dir ? `${heat}: yön ${dir}` : heat),
  foundToast: (prize: number) => `NICS'in hazinesini buldun! +${n(prize)} TIDE`,
  relic: (name: string) => `ve bir NICS yadigârı: ${name}`,
  ticketToast: "Bilet alındı. Bol şans!",
  wonBy: (name: string) => `Bulan: ${name}`,
  notFound: "Bu sefer kimse bulamadı. Havuz sonraki avı bekliyor.",
  legend: "Kazıların",
  others: "Diğer avcıların kazdığı yerler",
  winnersTitle: "Hazine bulanlar",
  noWinners: "Henüz hazine bulunmadı. İlk sen ol.",
  yourWins: (w: number) => `Bulduğun hazine: ${w}`,
  rulesTitle: "Nasıl işler",
  rules: (r: { ticket: number; digs: number; maxTickets: number; base: number; hours: number }) => [
    `Bir bilet ${n(r.ticket)} TIDE tutar ve ${r.digs} kazı hakkı verir. Her avda en fazla ${r.maxTickets} bilet. Bilet parası ödül havuzuna gider.`,
    "Yalnızca bulunduğun semtte kazabilirsin. Önce oraya git.",
    "Sıcak çok yakın, ılık yakın, serin uzak, soğuk çok uzak demektir. Ok hazineyi gösterir. Yukarısı kuzeydir.",
    `Bulan, havuzu, Rezerv'den ayrıca ${n(r.base)} TIDE'ı ve nadir bir NICS yadigârını kazanır. Bir av ${r.hours} saat sürer; hazineyi kimse bulamazsa havuz sonraki ava geçer.`,
  ],
  relics: { prism: "NICS Prizması", seed: "NICS Tohumu" } as Record<string, string>,
  errors: {
    session: "Lütfen tekrar giriş yap.",
    closed: "Bu av bitti. Sonraki yakında başlar.",
    limit: "Bu av için en fazla bileti zaten aldın.",
    insufficient: "Yeterli serbest TIDE yok.",
    not_found: "Avın semtinde bir kara arsası seç.",
    away: "Önce avın semtine git.",
    no_digs: "Kazı hakkın bitti. Bilet al.",
    dug: "Orayı zaten kazdın.",
    busy: "Bir saniye, tekrar dene.",
    treasury_empty: "Rezerv şu anda boş.",
    action: "Bir şeyler ters gitti.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } satisfies Record<HuntError, string>,
};
