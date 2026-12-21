import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import { bg } from "./strings.bg";
import type { ResidentsStrings } from "./strings";

export const it: ResidentsStrings = {
  avatarTitle: "Il tuo avatar",
  chooseAvatar: "Scegli il tuo avatar",
  avatarIntro: "Così ti vedono gli altri residenti sulla mappa. Puoi cambiarlo quando vuoi nel tuo profilo.",
  styles: {
    drop: "Goccia",
    explorer: "Esploratore",
    builder: "Costruttore",
    sailor: "Marinaio",
    scholar: "Studioso",
    pilot: "Pilota",
    diver: "Sub",
    robot: "Robot",
    astronaut: "Astronauta",
    wisp: "Fuoco fatuo",
  } satisfies Record<AvatarStyle, string>,
  colour: "Colore",
  visible: "Mostrami sulla mappa agli altri residenti",
  visibleHint: "Quando è disattivato, nessun altro ti vede sulla mappa. Tu continui a vederti.",
  save: "Salva avatar",
  saving: "Salvataggio…",
  saved: "Salvato",
  next: "Avanti",
  skip: "Salta per ora",
  online: (n: number) => (n === 1 ? "1 residente online" : `${n.toLocaleString("en")} residenti online`),
  recent: (n: number) => (n === 1 ? "1 residente negli ultimi 3 giorni" : `${n.toLocaleString("en")} residenti negli ultimi 3 giorni`),
  aloneNow: "Nessun altro residente online in questo momento",
  showResidents: "Mostra residenti",
  hideResidents: "Nascondi residenti",
  residentAway: "assente",
  errors: {
    session: "La sessione è scaduta. Accedi di nuovo.",
    style: "Scegli uno degli avatar.",
    hue: "Scegli uno dei colori.",
    action: "Non possibile.",
    network: "Problema di connessione. Controlla internet e riprova.",
  } satisfies Record<ResidentsError, string>,
};
