import type { LanternStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");

export const tr: LanternStrings = {
  pier: "Fener İskelesi", pierText: (d) => `${d} semtinde sakini olan her evin burada yanan bir feneri var. Yeni bir ışık, yeni bir komşu demektir.`,
  lit: (h) => `${n(h)} fener yanıyor`, none: "Henüz yanan fener yok. İlkini ilk ev yakacak.", fresh: "Yeni", yours: "Senin evin",
  ribbon: "Fenerindeki kurdele", ribbonText: "Rengini seç. Ücretsiz.", saved: "Kurdele bağlandı.",
  colours: { coral: "Mercan", amber: "Kehribar", lime: "Misket limonu", teal: "Camgöbeği", sky: "Gök mavisi", violet: "Mor", rose: "Gül", pearl: "İnci" },
  house: "Liman Mutfağı", houseText: "Yaşanan bir çatı katı olan sedir ev. Geniş mutfak penceresi hep en yakın suya bakar.",
  sharePlace: "Bir arkadaşına nerede olduğunu söyle",
  neighbours: (d) => `Komşular: ${d}`, homes: (k) => `${n(k)} ev`, nobody: "Burada henüz kimse yaşamıyor. İlk ev, ilk komşu olacak.", hello: "Selam ver", helloDone: "Selam verdin", newNeighbour: (d) => `Yeni komşu: ${d}`, sit: "Banka otur", stand: "Kalk", sitHome: "Evinin ışığı kıyıda yanıyor.", sitText: "İskelenin ucundan görünen mahalle ışıkları.", goHome: "Beni eve götür",
  errors: { session: "Lütfen tekrar giriş yap.", not_owner: "Kurdeleyi yalnızca sahibi seçer.", no_home: "Burada henüz tamamlanmış bir ev yok.", colour: "Başka bir renk seç.", network: "Bağlantı yok. Lütfen tekrar dene." },
};
