import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const tr: ResidentsStrings = {
  avatarTitle: "Avatarın",
  chooseAvatar: "Avatarını seç",
  avatarIntro: "Diğer sakinler seni haritada böyle görür. İstediğin zaman profilinden değiştirebilirsin.",
  styles: {
    drop: "Damla",
    explorer: "Kâşif",
    builder: "İnşaatçı",
    sailor: "Denizci",
    scholar: "Bilgin",
    pilot: "Pilot",
    diver: "Dalgıç",
    robot: "Robot",
    astronaut: "Astronot",
    wisp: "Peri ışığı",
  } satisfies Record<AvatarStyle, string>,
  colour: "Renk",
  visible: "Beni haritada diğer sakinlere göster",
  visibleHint: "Kapalıyken haritada seni kimse görmez. Sen kendini yine görürsün.",
  save: "Avatarı kaydet",
  saving: "Kaydediliyor…",
  saved: "Kaydedildi",
  next: "İleri",
  skip: "Şimdilik atla",
  // on the map
  online: (n: number) => (n === 1 ? "1 sakin çevrimiçi" : `${n.toLocaleString("en")} sakin çevrimiçi`),
  recent: (n: number) => (n === 1 ? "Son 3 günde 1 sakin" : `Son 3 günde ${n.toLocaleString("en")} sakin`),
  aloneNow: "Şu anda çevrimiçi başka sakin yok",
  showResidents: "Sakinleri göster",
  hideResidents: "Sakinleri gizle",
  residentAway: "uzakta",
  errors: {
    session: "Oturumun sona erdi. Lütfen tekrar giriş yap.",
    style: "Avatarlardan birini seç.",
    hue: "Renklerden birini seç.",
    action: "Mümkün değil.",
    network: "Bağlantı sorunu. İnternetini kontrol edip tekrar dene.",
  } satisfies Record<ResidentsError, string>,
};
