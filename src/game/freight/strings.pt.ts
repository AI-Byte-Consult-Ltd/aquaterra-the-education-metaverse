import type { FreightError } from "./api";
import type { FreightStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d} d ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
};

export const pt: FreightStrings = {
  n,
  span,
  title: "Carga da cidade",
  short: "Carga",
  intro:
    "Carga a granel por todo o mundo. Todo dia os distritos publicam contratos de frete: precisam de um carregamento de um bem e pagam acima do preço da Reserva. Envie de um distrito onde você tenha uma empresa ou fazenda. Trens e balsas são baratos, mas precisam de estação ou porto nas duas pontas, então as fábricas perto dos trilhos e das docas levam vantagem.",
  tabs: { contracts: "Contratos", shipments: "Envios" } as Record<string, string>,
  mode: { truck: "Caminhão", train: "Trem de carga", ferry: "Balsa de carga" } as Record<string, string>,
  emoji: { truck: "🚛", train: "🚂", ferry: "⛴️" } as Record<string, string>,
  modeNote: (speed, rate, max) => `${n(speed)} quadros/h · ${rate}% do valor por 100 quadros · até ${n(max)} unidades`,
  needs: { truck: "estradas, mesma terra", train: "estação nas duas pontas", ferry: "porto nas duas pontas" } as Record<string, string>,
  bonus: (b: number) => `+${b}%`,
  filled: (f: number, u: number) => `${n(f)} / ${n(u)}`,
  hubs: (st: boolean, pt: boolean) => [st ? "🚉" : "", pt ? "⚓" : ""].join(""),
  newIn: (s) => `Novos contratos em ${s}`,
  moved: (u) => `${n(u)} unidades transportadas esta semana`,
  ship: "Enviar",
  from: "De",
  by: "Por",
  units: "Unidades",
  noOrigin: "Você envia de distritos onde tem uma empresa ou fazenda. Primeiro crie uma em Indústria ou Fazendas.",
  noRoute: "Não há linha daqui: sem terra em comum, estação ou porto.",
  estimate: (pay, fee, h) => `≈ ${pay.toFixed(1)} TIDE na entrega · taxa ${n(fee)} TIDE · ${h.toFixed(1)} h`,
  have: (u) => `você tem ${n(u)}`,
  full: "Cheio",
  today: (k, max) => `${k}/${max} envios hoje`,
  hubShare: (p) => `${p}% da taxa de um trem ou balsa vai para o dono da estação ou do porto de onde você envia.`,
  shipments: "Seus envios",
  none: "Ainda não há envios.",
  arrives: (s) => `chega em ${s}`,
  arrived: "chegou",
  paid: (v) => `pago ${n(v)} TIDE`,
  unload: "Descarregar e receber",
  earned: (v) => `Lucro com frete: ${n(v)} TIDE`,
  signIn: "Entre para enviar",
  toast: {
    sent: (h, fee) => `A caminho · ${h.toFixed(1)} h · taxa ${n(fee)} TIDE`,
    delivered: (k, v) => `${k} ${k === 1 ? "envio entregue" : "envios entregues"} · ${n(v)} TIDE`,
  },
  errors: {
    session: "Entre novamente.",
    not_found: "Esse contrato não existe mais.",
    mode: "Essa linha não liga estes distritos.",
    origin: "Escolha um distrito onde você tenha uma empresa ou fazenda.",
    limit: "Você não pode fazer mais envios hoje.",
    units: "Quantas unidades?",
    too_big: "Grande demais para uma carga deste tipo.",
    full: "O contrato não precisa de tantas.",
    insufficient: "TIDE livre insuficiente para a taxa.",
    nothing: "Não há bens suficientes no seu armazém.",
    not_ready: "Nada chegou ainda.",
    treasury_empty: "A Reserva está vazia no momento.",
    action: "Não funcionou.",
    network: "Sem conexão com a cidade. Tente de novo.",
  } as Record<FreightError, string>,
};
