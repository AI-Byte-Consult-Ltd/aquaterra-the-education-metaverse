import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const pt: QuestsStrings = {
  tide,
  title: "Missões da NICS AI",
  short: "Missões",
  backToWorld: "Voltar ao mundo",
  intro:
    "Todo dia à meia-noite UTC, a NICS AI, a mente da cidade, olha o que aconteceu em AquaTerra e escreve novas missões: lugares que pouca gente visita, jogos que poucos jogam, decisões que esperam os cidadãos. As recompensas vêm do fundo da NICS AI.",
  signIn: "Entre para fazer missões e coletar recompensas.",
  quest: (q) => {
switch (q.id) {
case "visit":
return { title: `Visite ${q.districtName}`, how: "Vá até lá de carro, trem, balsa ou avião. Também vale se você já estiver no distrito." };
case "play":
return { title: `Jogue ${q.title}`, how: `Uma atração temporária da NICS AI em ${q.address}, ${q.districtName}. Vá até o lote e jogue uma vez (ganhando ou perdendo).` };
case "civic":
return { title: "Dê sua opinião", how: `${n(q.open)} ${q.open === 1 ? "proposta espera" : "propostas esperam"} na Comunidade. Assine uma petição ou vote hoje.` };
case "ride":
return { title: `Viaje de ${{ train: "trem", ferry: "balsa", plane: "avião" }[q.mode]}`, how: `Faça hoje pelo menos uma viagem de ${{ train: "trem", ferry: "balsa", plane: "avião" }[q.mode]}.` };
case "ask":
return { title: questionOf(q.topic), how: "Uma só tentativa. A resposta está na página da Comunidade." };
}
},
  reward: (v) => (v > 0 ? `+${tide(v)}` : "Sem recompensa hoje"),
  claim: "Receber",
  claimed: "Coletado",
  done: "Pronto",
  todo: "A fazer",
  go: "Ir",
  rightAnswer: "Certo!",
  wrongAnswer: "Não foi desta vez. Volte amanhã.",
  paid: (v, tax) => `+${tide(v - tax)} para sua carteira (${tide(tax)} de imposto de renda para o Tesouro do Estado)`,
  fundEmpty: "Feito! O fundo da NICS AI para hoje acabou, então esta não paga nada. Novas missões e recompensas amanhã.",
  fund: "Fundo da NICS AI",
  fundNote: "Abastecido todo dia pela parte da NICS AI na folha de pagamento do Estado. Paga missões e minijogos.",
  potLeft: "Resta para hoje",
  people: "Cidadãos premiados hoje",
  resets: (iso) => `Novas missões em ${hoursTo(iso)}`,
  tax: (p) => `As recompensas são renda: ${p}% de imposto de renda vai para o Tesouro do Estado.`,
  why: "Por que a NICS AI escolheu estas",
  journal: "Diário da NICS AI",
  journalLine: (pot, paid, people) => `Reservou ${tide(pot)}, pagou ${tide(paid)} a ${n(people)} ${people === 1 ? "cidadão" : "cidadãos"}`,
  errors: {
    session: "Entre novamente.",
    quest: "Esta missão não está na lista de hoje.",
    not_ready: "Ainda não foi feita.",
    claimed: "Já coletada.",
    answered: "Você já respondeu hoje.",
    choice: "Escolha uma das respostas.",
    action: "Algo deu errado.",
    network: "Problema de conexão. Verifique sua internet e tente de novo.",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "Quantos cidadãos AquaTerra tem?",
    districts: "Quantos distritos a Comunidade tem?",
    council: "Quantas cadeiras do Conselho de First Light estão ocupadas?",
    treasury: "Quantos TIDE há no Tesouro do Estado?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};
