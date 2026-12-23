import type { AvatarStyle } from "./avatars";
import type { ResidentsError } from "./api";
import type { ResidentsStrings } from "./strings";

export const pt: ResidentsStrings = {
  avatarTitle: "Seu avatar",
  chooseAvatar: "Escolha seu avatar",
  avatarIntro: "É assim que os outros moradores veem você no mapa. Você pode mudar quando quiser no seu perfil.",
  styles: {
    drop: "Gota",
    explorer: "Explorador",
    builder: "Construtor",
    sailor: "Marinheiro",
    scholar: "Erudito",
    pilot: "Piloto",
    diver: "Mergulhador",
    robot: "Robô",
    astronaut: "Astronauta",
    wisp: "Fogo-fátuo",
  } satisfies Record<AvatarStyle, string>,
  colour: "Cor",
  visible: "Mostrar-me no mapa aos outros moradores",
  visibleHint: "Quando desativado, ninguém mais vê você no mapa. Você continua se vendo.",
  save: "Salvar avatar",
  saving: "Salvando…",
  saved: "Salvo",
  next: "Próximo",
  skip: "Pular por enquanto",
  online: (n) => (n === 1 ? "1 morador online" : `${n.toLocaleString("en")} moradores online`),
  recent: (n) => (n === 1 ? "1 morador nos últimos 3 dias" : `${n.toLocaleString("en")} moradores nos últimos 3 dias`),
  aloneNow: "Nenhum outro morador online agora",
  showResidents: "Mostrar moradores",
  hideResidents: "Ocultar moradores",
  residentAway: "ausente",
  errors: {
    session: "Sua sessão terminou. Entre novamente.",
    style: "Escolha um dos avatares.",
    hue: "Escolha uma das cores.",
    action: "Não é possível.",
    network: "Problema de conexão. Verifique sua internet e tente de novo.",
  } satisfies Record<ResidentsError, string>,
};
