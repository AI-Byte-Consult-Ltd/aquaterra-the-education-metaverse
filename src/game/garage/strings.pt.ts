import type { GarageError } from "./api";
import type { GarageStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const pt: GarageStrings = {
  n,
  span,
  title: "Garagem e rotas",
  short: "Garagem e rotas",
  intro:
    "Suas próprias rodas, velas e asas. Leve bens do seu armazém a outros distritos e venda-os lá com um extra pela distância, ou entre na corrida de hoje e leve o fundo de prêmios.",
  tabs: { garage: "Garagem", routes: "Rotas de comércio", race: "Corrida" } as Record<string, string>,
  vehicle: { scooter: "Scooter", car: "Carro esportivo", truck: "Caminhão", yacht: "Iate", jet: "Jatinho particular", sleigh: "Trenó" } as Record<string, string>,
  emoji: { scooter: "🛵", car: "🏎️", truck: "🚚", yacht: "🛥️", jet: "🛩️", sleigh: "🛷" } as Record<string, string>,
  speed: (v) => `${n(v)} quadros/h`,
  hold: (v) => `capacidade: ${n(v)} unidades`,
  noRace: "não corre",
  buy: (p) => `Comprar · ${n(p)} TIDE`,
  owned: "Na sua garagem",
  routesIntro: (base, per, max, wanted) => `Carregue bens do seu armazém e leve-os de onde você está para outro distrito. Lá eles são vendidos pelo preço da Reserva +${base}%, mais 1% a cada ${per} quadros (até +${max}%), e +${wanted}% a mais pelos bens que o distrito procura hoje.`,
  from: (d) => `De ${d}`,
  needVehicle: "Primeiro compre um veículo na garagem.",
  emptyStore: "Seu armazém está vazio. Colha uma fazenda ou traga uma pesca do mar.",
  pickVehicle: "Veículo",
  pickGood: "Bens",
  pickUnits: "Unidades",
  pickTo: "Destino",
  wanted: "procurado hoje",
  premium: (p: number) => `+${p}%`,
  estimate: (v, h) => `≈ ${v.toFixed(2)} TIDE na chegada · ${h.toFixed(1)} h`,
  go: "Enviar",
  runs: "Na estrada",
  arrives: (s) => `chega em ${s}`,
  arrived: "chegou",
  sold: (v) => `vendido por ${n(v)} TIDE`,
  unload: "Descarregar e vender",
  today: (k, max) => `${k}/${max} viagens hoje`,
  earned: (v) => `Ganho em rotas: ${n(v)} TIDE`,
  raceIntro: (fee, bonus) => `Uma corrida por dia. Inscreva um dos seus veículos por ${n(fee)} TIDE; a corrida acontece quando o dia termina (UTC). Vale a velocidade e também a sorte. Prêmios: 60% / 25% / 15% do fundo, e a Reserva acrescenta ${n(bonus)} TIDE para o vencedor.`,
  pool: (v) => `Fundo de prêmios: ${n(v)} TIDE`,
  startsIn: (s) => `Corrida em ${s}`,
  enter: (k) => `Entrar com ${k}`,
  entered: (k) => `Você corre com: ${k}`,
  runners: "No grid",
  noRunners: "Ninguém entrou ainda. Seja o primeiro.",
  last: (d) => `Última corrida · ${d}`,
  won: (v) => `Ganho em corridas: ${n(v)} TIDE`,
  signIn: "Entre para dirigir",
  toast: {
    bought: "O veículo está na sua garagem.",
    started: (h) => `Na estrada · ${h.toFixed(1)} h`,
    delivered: (k, v) => `${k} ${k === 1 ? "entrega vendida" : "entregas vendidas"} por ${n(v)} TIDE`,
    entered: "Você está no grid. Boa sorte!",
  },
  errors: {
    session: "Entre novamente.",
    not_found: "Não encontrado.",
    owned: "Você já tem.",
    insufficient: "TIDE livre insuficiente.",
    no_vehicle: "Você precisa desse veículo primeiro.",
    busy: "Esse veículo está na estrada.",
    limit: "Você não pode fazer mais viagens hoje.",
    units: "Quantas unidades?",
    hold: "Não cabe no compartimento.",
    nothing: "Não há bens suficientes no seu armazém.",
    not_ready: "Nada chegou ainda.",
    no_race: "Jatinhos não correm.",
    entered: "Você já está na corrida de hoje.",
    treasury_empty: "A Reserva está vazia no momento.",
    action: "Não funcionou.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } as Record<GarageError, string>,
};
