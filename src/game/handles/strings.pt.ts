import type { HandleError } from "./api";
import type { HandleStrings } from "./strings";

export const pt: HandleStrings = {
  label: "Seu @usuário",
  hint: "Único, com letras latinas, números e _ (3–20). É por ele que os moradores enviam Tide a você.",
  pickTitle: "Escolha seu @usuário",
  pickIntro: "Seu nome pode se repetir, seu @usuário não. É por ele que outros moradores encontram você e enviam Tide.",
  suggested: "Criamos este a partir do seu nome. Fique com ele ou digite o seu.",
  autoNote: "Criado a partir do seu nome. Você pode mudá-lo uma vez grátis.",
  nextChange: (date) => `Você pode mudá-lo de novo em ${date}.`,
  checking: "Verificando…",
  free: (h) => `@${h} está livre`,
  save: "Salvar",
  saved: "Salvo",
  keep: "Manter e continuar",
  changed: (h) => `Seu usuário agora é @${h}`,
  searchHint: "Digite @usuário ou um nome",
  noMatches: "Nenhum morador encontrado",
  errors: {
    session: "Sua sessão terminou. Entre novamente.",
    format: "Use de 3 a 20 letras latinas, números ou _ (sem _ no início ou no fim).",
    reserved: "Este usuário está reservado.",
    taken: "Este usuário já está em uso. Tente outro.",
    too_soon: "Você mudou seu usuário há pouco tempo. Aguarde.",
    network: "Problema de conexão. Verifique sua internet e tente de novo.",
  } satisfies Record<HandleError, string>,
};
