import type { OrbitError } from "./api";
import type { OrbitStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;
const RARITY = ["", "Common", "Uncommon", "Rare", "Epic", "Legendary", "Mythic"];

export const pt: OrbitStrings = {
  tide,
  n,
  title: "Orbit",
  short: "Orbit",
  backToWorld: "Voltar ao mundo",
  intro:
    "Acima de AquaTerra gira o Sistema Solar. Seus planetas, luas e asteroides guardam 10,000 concessões de mineração: as Milky Way Marvels. Traga sua concessão para casa pelo Porto do Patrimônio e extraia o recurso todo dia. A Reserva de AquaTerra compra o que você extrai por Tide.",
  stats: (total, owned, miners) => `${n(total)} concessões · ${n(owned)} trazidas para casa · ${n(miners)} ${miners === 1 ? "minerador" : "mineradores"}`,
  notLoaded: "As cartas celestes ainda estão sendo traçadas a partir dos registros NFT. Volte em alguns minutos.",
  tapHint: "Toque em um planeta para ver suas luas e concessões.",
  sun: "Sol",
  belt: "Cinturão de asteroides",
  outer: "Sistema Solar exterior",
  bodies: (k) => `${n(k)} ${k === 1 ? "corpo" : "corpos"}`,
  claims: (k) => `${n(k)} ${k === 1 ? "concessão" : "concessões"}`,
  home: (k) => `${n(k)} em casa`,
  rarity: (r) => RARITY[r] ?? "",
  free: "Ainda na blockchain",
  yours: "Seu",
  resources: "Recursos",
  perUnit: (p) => `${p} TIDE por unidade`,
  bring: "Trazer uma concessão para casa",
  bringNote: "Tem um NFT Milky Way Marvels? Vincule sua carteira no Porto do Patrimônio e troque-o: ele vira a mesma concessão aqui.",
  mine: "Minhas concessões",
  mineAll: "Extrair de todas",
  minedToday: "Já extraído hoje",
  perDay: (u, res) => `${n(u)} de ${res} por dia`,
  noClaims: "Você ainda não tem concessões.",
  hold: "Meu porão",
  holdEmpty: "O porão está vazio. Explore suas concessões para enchê-lo.",
  sell: "Vender",
  worth: (v) => `vale ${tide(v)}`,
  mined: (k) => `Você extraiu de ${n(k)} ${k === 1 ? "concessão" : "concessões"}. Os recursos estão no seu porão.`,
  sold: (units, res, t, tax) => `Você vendeu ${n(units)} de ${res} por ${tide(t)}. ${tax}% de imposto de renda vai para o Tesouro do Estado.`,
  resets: (iso) => `Próxima extração em ${hoursTo(iso)}`,
  history: "Atividade recente",
  logMine: (u, res) => `Extração: ${n(u)} de ${res}`,
  logSell: (u, res, t) => `Venda: ${n(u)} de ${res} por ${tide(t)}`,
  signIn: "Entre para ver e explorar suas concessões.",
  soon: "Em breve: expedições a partir do Skyport.",
  close: "Fechar",
  errors: {
    session: "Entre novamente.",
    not_found: "Este corpo não está nas cartas.",
    mined_today: "Você já extraiu de todas as concessões hoje. Volte amanhã.",
    no_claims: "Você ainda não tem concessões. Traga uma pelo Porto do Patrimônio.",
    nothing: "Não há nada deste recurso no seu porão.",
    units: "Você não tem tantas unidades.",
    too_little: "É pouco para vender: não chega a um TIDE inteiro.",
    action: "Algo deu errado.",
    network: "Problema de conexão. Verifique sua internet e tente de novo.",
  } satisfies Record<OrbitError, string>,
};

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
