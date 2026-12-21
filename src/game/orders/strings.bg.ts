import type { OrderError } from "./api";
import type { OrderStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const bg: OrderStrings = {
  n,
  tide,
  title: "Поръчки на града",
  short: "Поръчки",
  backToWorld: "Обратно към света",
  intro:
    "Всеки ден NICS AI преглежда от какво има нужда градът и публикува поръчки: реколта за празник, тухли за мост, риба за пристанищния пазар. Доставете от склада си и градът плаща повече от Резерва. Поръчките изтичат в полунощ UTC, изпълнени или не.",
  nics: "NICS AI, градски планиращ",
  today: "Днешни поръчки",
  none: "Днес няма поръчки.",
  endsIn: (h: number, m: number) => `Нови поръчки след ${h} ч ${m} мин`,
  projects: {
    feast: "празника на Основателите", canteen: "училищните столове", foodbank: "градската хранителна банка", festival: "празника на реколтата",
    fishmarket: "пристанищния рибен пазар", harbourfeast: "пристанищния празник",
    bridge: "нов мост", school: "ново училище", harbour: "пристанищните работи", clinic: "нова клиника", library: "градската библиотека", seawall: "морската стена",
    foundry: "градската леярна", roads: "ремонт на пътища", station: "новата гара", workshop: "градските работилници",
  } as Record<string, string>,
  need: (q: number, good: string, project: string) => `${n(q)} ${good} за ${project}`,
  pays: (r: number, p: number, pct: number) => `Плаща ${n(r)} TIDE за единица (Резерв ${n(p)}, +${pct - 100}%)`,
  progress: (d: number, q: number, s: number) => `${n(d)} от ${n(q)} доставени · ${n(s)} ${s === 1 ? "доставчик" : "доставчици"}`,
  filled: "Изпълнена. Благодарим!",
  youHave: (h: number) => `Имате ${n(h)}`,
  deliver: (u: number, t: number) => `Достави ${n(u)} за ${tide(t)}`,
  howToGet: "Отгледайте го във ферма, произведете го в индустрията или го купете на пазара.",
  signIn: "Влезте, за да доставяте на града.",
  rules: (share: number, cap: number, tax: number) =>
    `Един жител изпълнява най-много ${share}% от поръчка и печели до ${tide(cap)} на ден от поръчки. Плащането идва от Резерва на AquaTerra; ${tax}% данък върху дохода отиват в Държавната хазна. Доставените стоки се използват от града.`,
  earned: (v: number, cap: number) => `Спечелено от поръчки днес: ${tide(v)} от ${tide(cap)}`,
  past: "Последните дни",
  pastRow: (o: number, f: number, u: number, t: number) => `${f} от ${o} изпълнени · ${n(u)} единици · ${tide(t)} платени`,
  workforce: "Работна сила",
  workforceIntro: (base: number) =>
    `Във вашите домове живеят NPC жители и те работят във вашите фирми и ферми. С достатъчно хора всичко работи на пълна скорост; без никого работи на ${base}%.`,
  people: "Хора във вашите домове",
  jobs: "Работни места във фирмите и фермите ви",
  output: "Производство",
  outputNote: (pct: number, people: number, jobs: number) =>
    jobs === 0 ? "Още няма работни места: създайте фирма или засейте нива." : people >= jobs ? `Напълно заето: ${pct}% скорост.` : `Липсват ${n(jobs - people)} ${jobs - people === 1 ? "работник" : "работници"}: ${pct}% скорост. Строете домове, за да растете.`,
  homes: "Домове",
  noHomes: "Още няма домове. В къщичка живеят хора; в небостъргач много повече.",
  homeKind: (k: string, level: number) => (k === "tower" ? `Небостъргач, ${[0, 10, 30, 60][level] ?? 0} етажа` : k === "starter" ? "Първа къща" : "Къщичка"),
  peopleN: (v: number) => `${n(v)} ${v === 1 ? "човек" : "души"}`,
  homeTable: (h: { starter: number; cottage: number; tower1: number; tower2: number; tower3: number }) =>
    `В първата къща живеят ${h.starter}, в къщичка ${h.cottage}, в небостъргач ${h.tower1} / ${h.tower2} / ${h.tower3} (10 / 30 / 60 етажа).`,
  jobTable: "Работни места на фирма",
  farmJobs: "Нива", seaJobs: "Морска клетка",
  city: (p: number, j: number) => `Градът: ${n(p)} NPC жители, ${n(j)} работни места`,
  delivered: (u: number, t: number) => `Доставени ${n(u)}: ${tide(t)} преди данък.`,
  errors: {
    session: "Моля, влезте отново.",
    not_found: "Поръчката не е намерена.",
    expired: "Тази поръчка изтече.",
    filled: "Тази поръчка вече е изпълнена.",
    share: "Доставихте своя дял от тази поръчка. Оставете и за другите жители.",
    cap: "Достигнахте днешния лимит за поръчки на града.",
    nothing: "Нямате от това в склада си.",
    units: "Грешен брой единици.",
    too_little: "Твърде малко за изплащане.",
    action: "Нещо се обърка.",
    network: "Няма връзка с градската служба. Опитайте отново.",
  } satisfies Record<OrderError, string>,
};
