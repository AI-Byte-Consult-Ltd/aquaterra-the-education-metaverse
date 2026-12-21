import type { Quest, QuestsError } from "./api";
import type { QuestsStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const bg: QuestsStrings = {
  tide,
  title: "Мисии на NICS AI",
  short: "Мисии",
  backToWorld: "Обратно към света",
  intro:
    "Всеки ден в полунощ UTC NICS AI, умът на града, преглежда какво се е случило в AquaTerra и пише нови мисии: места, които малцина посещават, игри, които малцина играят, решения, които чакат гражданите. Наградите идват от фонда на NICS AI.",
  signIn: "Влезте, за да поемате мисии и да събирате награди.",
  quest: (q: Quest): { title: string; how: string } => {
    switch (q.id) {
      case "visit":
        return { title: `Посетете ${q.districtName}`, how: "Отидете там с кола, влак, ферибот или самолет. Престоят в квартала също се брои." };
      case "play":
        return { title: `Играйте ${q.title}`, how: `Временна атракция на NICS AI на ${q.address}, ${q.districtName}. Отидете до парцела и изиграйте една игра (победа или загуба).` };
      case "civic":
        return { title: "Кажете мнението си", how: `${n(q.open)} ${q.open === 1 ? "предложение чака" : "предложения чакат"} в Общността. Подпишете петиция или гласувайте днес.` };
      case "ride":
        return { title: `Пътувайте с ${({ train: "влак", ferry: "ферибот", plane: "самолет" })[q.mode]}`, how: `Направете поне едно пътуване с ${({ train: "влак", ferry: "ферибот", plane: "самолет" })[q.mode]} днес.` };
      case "ask":
        return { title: questionOf(q.topic), how: "Един опит. Отговорът е на страницата на Общността." };
    }
  },
  reward: (v: number) => (v > 0 ? `+${tide(v)}` : "Днес без награда"),
  claim: "Вземи",
  claimed: "Взето",
  done: "Готово",
  todo: "За изпълнение",
  go: "Напред",
  rightAnswer: "Вярно!",
  wrongAnswer: "Не този път. Елате утре.",
  paid: (v: number, tax: number) => `+${tide(v - tax)} в портфейла ви (${tide(tax)} данък върху дохода за Държавната хазна)`,
  fundEmpty: "Готово! Фондът на NICS AI за днес е изчерпан, затова тази мисия не плаща. Нови мисии и награди утре.",
  fund: "Фонд на NICS AI",
  fundNote: "Попълва се всеки ден от дела на NICS AI в държавните заплати. Плаща мисиите и мини игрите.",
  potLeft: "Остава за днес",
  people: "Наградени граждани днес",
  resets: (iso: string) => `Нови мисии след ${hoursTo(iso)}`,
  tax: (p: number) => `Наградите са доход: ${p}% данък върху дохода отиват в Държавната хазна.`,
  why: "Защо NICS AI избра тези",
  journal: "Дневник на NICS AI",
  journalLine: (pot: number, paid: number, people: number) => `Заделени ${tide(pot)}, изплатени ${tide(paid)} на ${n(people)} ${people === 1 ? "гражданин" : "граждани"}`,
  errors: {
    session: "Моля, влезте отново.",
    quest: "Тази мисия не е в днешния списък.",
    not_ready: "Още не е изпълнена.",
    claimed: "Вече е взето.",
    answered: "Днес вече отговорихте.",
    choice: "Изберете един от отговорите.",
    action: "Нещо се обърка.",
    network: "Проблем с връзката. Проверете интернета и опитайте отново.",
  } satisfies Record<QuestsError, string>,
};

function questionOf(t: "citizens" | "districts" | "council" | "treasury") {
  return {
    citizens: "Колко граждани има AquaTerra?",
    districts: "Колко квартала има Общността?",
    council: "Колко места в Съвета на Първата светлина са заети?",
    treasury: "Колко TIDE има в Държавната хазна?",
  }[t];
}

function hoursTo(iso: string) {
  const ms = Math.max(0, new Date(iso).getTime() - Date.now());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h} ч ${m} мин` : `${m} мин`;
};
