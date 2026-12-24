import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} gün ${h} sa` : h ? `${h} sa ${m} dk` : `${m} dk`;
};

export const tr: FreightStrings = {
  n,
  span,
  title: "Şehir Yük Taşımacılığı",
  short: "Yük",
  intro:
    "Dünyanın dört bir yanına toplu yük. Semtler her gün yük sözleşmesi yayınlar: bir maldan bir parti isterler ve Rezerv fiyatının üzerinde öderler. Şirketinin ya da çiftliğinin olduğu bir semtten gönder. Trenler ve feribotlar ucuzdur ama iki uçta da istasyon ya da liman ister; bu yüzden rayların ve rıhtımların yanındaki işletmeler kazanır.",
  tabs: { contracts: "Sözleşmeler", shipments: "Gönderiler" } as Record<string, string>,
  mode: { truck: "Kamyon", train: "Yük treni", ferry: "Yük feribotu" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed: number, rate: number, max: number) => `${n(speed)} kare/sa · 100 karede değerin %${rate} kadarı · en fazla ${n(max)} birim`,
  needs: { truck: "yollar, aynı diyar", train: "iki uçta istasyon", ferry: "iki uçta liman" } as Record<string, string>,
  bonus: (b: number) => `+%${b}`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s: string) => `Yeni sözleşmeler: ${s} sonra`,
  moved: (u: number) => `Bu hafta ${n(u)} birim taşındı`,
  ship: "Gönder",
  from: "Nereden",
  by: "Araç",
  units: "Birim",
  noOrigin: "Şirketinin ya da çiftliğinin olduğu semtlerden gönderirsin. Önce Sanayi'de ya da Çiftlikler'de bir tane kur.",
  noRoute: "Buradan hat yok: ortak diyar, istasyon ya da liman yok.",
  estimate: (pay: number, fee: number, h: number) => `≈ teslimde ${pay.toFixed(1)} TIDE · ücret ${n(fee)} TIDE · ${h.toFixed(1)} sa`,
  have: (u: number) => `sende ${n(u)}`,
  full: "Dolu",
  today: (k: number, max: number) => `bugün ${k}/${max} gönderi`,
  hubShare: (p: number) => `Tren ya da feribot ücretinin %${p} kadarı, gönderdiğin istasyonun ya da limanın sahibine gider.`,
  shipments: "Gönderilerin",
  none: "Henüz gönderi yok.",
  arrives: (s: string) => `varışa ${s}`,
  arrived: "vardı",
  paid: (v: number) => `ödenen ${n(v)} TIDE`,
  unload: "Boşalt ve paranı al",
  earned: (v: number) => `Yük kârı: ${n(v)} TIDE`,
  signIn: "Göndermek için giriş yap",
  toast: {
    sent: (h: number, fee: number) => `Yolda · ${h.toFixed(1)} sa · ücret ${n(fee)} TIDE`,
    delivered: (k: number, v: number) => `${k} gönderi teslim edildi · ${n(v)} TIDE`,
  },
  errors: {
    session: "Lütfen tekrar giriş yap.",
    not_found: "O sözleşme artık yok.",
    mode: "O hat bu semtler arasında çalışmıyor.",
    origin: "Şirketinin ya da çiftliğinin olduğu bir semt seç.",
    limit: "Bugün başka gönderi yapılamaz.",
    units: "Kaç birim?",
    too_big: "Bu tür tek yük için çok büyük.",
    full: "Sözleşmenin o kadarına ihtiyacı yok.",
    insufficient: "Ücret için yeterli serbest TIDE yok.",
    nothing: "Deponda yeterli mal yok.",
    not_ready: "Henüz bir şey varmadı.",
    treasury_empty: "Rezerv şu anda boş.",
    action: "Olmadı.",
    network: "Şehirle bağlantı yok. Lütfen tekrar dene.",
  } as Record<FreightError, string>,
};
