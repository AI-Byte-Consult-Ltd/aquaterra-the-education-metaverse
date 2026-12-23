import type { FoundersStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");

export const pt: FoundersStrings = {
  title: "Cidadãos Fundadores",
  short: "Cidadãos Fundadores",
  kicker: "100 lugares · nunca reemitidos",
  headline: "Torne-se Cidadão Fundador do AquaTerra World",
  intro:
    "AquaTerra World é um mundo vivo de simulação criado por uma pequena equipe independente, com sua própria IA, a NICS, crescendo dentro dele. Só 100 pessoas serão Cidadãos Fundadores. Seu número é seu para sempre e nunca é vendido de novo.",
  gets: (tide) => ["Um lugar numerado, do #1 ao #100, na ordem de chegada dos pagamentos", "Seu nome na estela memorial ao lado da Torre First Light", "Uma insígnia permanente de Cidadão Fundador no seu perfil", `${n(tide)} TIDE para começar a construir, creditados na hora`],
  honest: "A estela e a insígnia estão sendo feitas agora e chegam em breve ao jogo. Seu lugar e o número ficam reservados a partir do momento em que o pagamento chega.",
  left: (l, s) => `Restam ${l} de ${s} lugares`,
  soldOut: "Os 100 lugares foram ocupados. Obrigado, fundadores.",
  mine: (k) => `Você é o Cidadão Fundador #${k}. Obrigado por construir este mundo conosco.`,
  payCard: (p) => `Pagar ${p} com cartão`,
  payCrypto: (p, c) => `Pagar ${p} ${c}`,
  signIn: "Entre para garantir um lugar",
  waitingCrypto: "Seu pedido com cripto está aberto na carteira: envie o valor exato lá e o lugar é seu.",
  toWallet: "Abrir a carteira",
  storeNote: "Os lugares são vendidos no site: abra aquaterra.aibyteconsult.com/founders no seu navegador.",
  seatsTitle: "A estela",
  free: "isento",
  failed: "Sem conexão com a cidade. Tente de novo.",
};
