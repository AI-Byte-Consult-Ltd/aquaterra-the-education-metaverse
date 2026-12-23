import type { DeleteStrings } from "./deleteStrings";

/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */

const MAIL = "info@aibyteconsult.com";

export const pt: DeleteStrings = {
  back: "AquaTerra World",
  title: "Exclua sua conta do AquaTerra World",
  intro: "AquaTerra World, da AI Byte Consult Ltd. Aqui você pode excluir sua conta, no app ou em qualquer navegador. A exclusão é imediata e não pode ser desfeita.",
  deletedTitle: "Excluído na hora",
  deleted: ["Seu e-mail, os códigos de acesso e as sessões.", "Seu nome de cidadão, @usuário e avatar.", "Os endereços de carteiras cripto vinculadas.", "Suas conversas com a NICS AI e seu consentimento, suas ideias e seus apoios a outras ideias.", "Seus avisos, sua presença e sua posição no mapa."],
  keptTitle: "O que permanece",
  kept: ["O que você construiu continua no mundo (terrenos, prédios, fazendas, estradas, Tide): passa para um registro anônimo de \"antigo morador\" no qual ninguém pode entrar e que não tem nenhum vínculo com você.", "Os registros de pagamentos e movimentos de Tide (valor, hora, referência do pagamento) são mantidos sem o seu e-mail, como exige a lei contábil e para prevenir fraudes. Revolut, Microsoft e Google mantêm os próprios registros de pagamento conforme suas políticas."],
  again: "Se você entrar de novo mais tarde com o mesmo e-mail, começará uma conta nova e vazia. O Tide e os terrenos da conta excluída não podem ser recuperados.",
  errSession: "Sua sessão terminou. Entre novamente.",
  errFounder: `A conta do Fundador não pode ser excluída aqui. Escreva para ${MAIL}.`,
  errOther: `Algo deu errado. Tente de novo ou escreva para ${MAIL}.`,
  done: "Sua conta foi excluída.",
  home: "Voltar ao AquaTerra World",
  signInFirst: "Para confirmar que é você, primeiro entre com o e-mail da conta. Enviaremos um código de uso único.",
  signIn: "Entrar para excluir",
  noAccess: `Não tem mais acesso a esse e-mail? Escreva para ${MAIL} e nós ajudamos.`,
  signedAs: "Você entrou como",
  typeTo: ["Digite", "para confirmar."] as [string, string],
  button: "Excluir minha conta",
  more: ["Saiba mais na nossa", "política de privacidade", "."] as [string, string, string],
};
