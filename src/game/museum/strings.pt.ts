import type { MuseumStrings } from "./strings";

export const pt: MuseumStrings = {
  title: "Museu de Arte Digital",
  short: "Museu",
  sign: "AQUATERRA · MUSEU DE ARTE DIGITAL",
  intro:
    "Um salão de luz no coração de First Light City. Caminhe entre as obras NFT das coleções de AquaTerra e encontre suas próprias peças nas paredes.",
  enter: "Entrar no museu",
  back: "Voltar à cidade",
  loading: "Abrindo os salões…",
  loadingArt: (k, n) => `Pendurando as obras · ${k} / ${n}`,
  works: (n) => `${n} obras nas paredes`,
  yours: (n) => (n ? `${n} delas são suas` : "Vincule uma carteira no Patrimônio para mostrar seus NFTs aqui"),
  yourPiece: "Da sua coleção",
  help: {
    desktop: "WASD ou setas para andar · Shift para correr · arraste para olhar · roda para zoom · clique em uma obra para vê-la",
    touch: "Alavanca esquerda para andar · arraste para olhar · toque em uma obra para vê-la",
  },
  vr: "Entrar em VR",
  vrNone: "O VR precisa do navegador de um headset (Meta Quest e similares)",
  quality: { high: "Brilho ligado", low: "Brilho desligado" },
  view: "Ver no salão",
  close: "Fechar",
  noWebgl: "Este aparelho não consegue mostrar cenas 3D. Tente um navegador mais novo ou outro aparelho.",
  card: {
    collection: "Coleção",
    chain: "Blockchain",
    token: "Token",
  },
  you: "Você",
};
