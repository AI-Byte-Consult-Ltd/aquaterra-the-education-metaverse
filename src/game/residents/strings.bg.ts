import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const bg: ResidentsStrings = {
  avatarTitle: "Твоят аватар",
  chooseAvatar: "Избери своя аватар",
  avatarIntro: "Така те виждат другите жители на картата. Можеш да го смениш по всяко време в профила си.",
  styles: {
    drop: "Капка",
    explorer: "Изследовател",
    builder: "Строител",
    sailor: "Моряк",
    scholar: "Учен",
    pilot: "Пилот",
    diver: "Водолаз",
    robot: "Робот",
    astronaut: "Астронавт",
    wisp: "Светлинка",
  },
  colour: "Цвят",
  visible: "Покажи ме на картата на другите жители",
  visibleHint: "Когато това е изключено, никой друг не те вижда на картата. Ти пак виждаш себе си.",
  save: "Запази аватара",
  saving: "Запазване…",
  saved: "Запазено",
  next: "Напред",
  skip: "Пропусни засега",
  online: (n) => (n === 1 ? "1 жител онлайн" : `${n.toLocaleString("en")} жители онлайн`),
  recent: (n) => (n === 1 ? "1 жител през последните 3 дни" : `${n.toLocaleString("en")} жители през последните 3 дни`),
  aloneNow: "В момента няма други жители онлайн",
  showResidents: "Покажи жителите",
  hideResidents: "Скрий жителите",
  residentAway: "отсъства",
  errors: {
    session: "Сесията ти изтече. Моля, влез отново.",
    style: "Избери един от аватарите.",
    hue: "Избери един от цветовете.",
    action: "Не е възможно.",
    network: "Проблем с връзката. Провери интернета и опитай отново.",
  },
};
