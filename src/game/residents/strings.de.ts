import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const de: ResidentsStrings = {
  avatarTitle: "Dein Avatar",
  chooseAvatar: "Wähle deinen Avatar",
  avatarIntro: "So sehen dich andere Bewohner auf der Karte. Du kannst ihn jederzeit in deinem Profil ändern.",
  styles: {
    drop: "Tropfen",
    explorer: "Entdecker",
    builder: "Baumeister",
    sailor: "Seefahrer",
    scholar: "Gelehrter",
    pilot: "Pilot",
    diver: "Taucher",
    robot: "Roboter",
    astronaut: "Astronaut",
    wisp: "Irrlicht",
  },
  colour: "Farbe",
  visible: "Zeig mich anderen Bewohnern auf der Karte",
  visibleHint: "Wenn das aus ist, sieht dich niemand sonst auf der Karte. Du selbst siehst dich weiterhin.",
  save: "Avatar speichern",
  saving: "Wird gespeichert…",
  saved: "Gespeichert",
  next: "Weiter",
  skip: "Jetzt überspringen",
  online: (n: number) => (n === 1 ? "1 Bewohner online" : `${n.toLocaleString("en")} Bewohner online`),
  recent: (n: number) => (n === 1 ? "1 Bewohner in den letzten 3 Tagen" : `${n.toLocaleString("en")} Bewohner in den letzten 3 Tagen`),
  aloneNow: "Gerade sind keine anderen Bewohner online",
  showResidents: "Bewohner zeigen",
  hideResidents: "Bewohner ausblenden",
  residentAway: "abwesend",
  errors: {
    session: "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.",
    style: "Wähle einen der Avatare.",
    hue: "Wähle eine der Farben.",
    action: "Nicht möglich.",
    network: "Verbindungsproblem. Prüfe dein Internet und versuch es erneut.",
  },
};
