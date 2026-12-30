import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const bg: UiStrings = {
  network: "Няма връзка с града. Моля, опитайте отново.",
  signIn: "Вход",
  loading: "Зареждане…",
  profile: "Профил",
  myPlots: {
    title: "Моите парцели",
    summary: (plots: number, districts: number, built: number, farms: number, works: number, piers: number): string =>
      `${n(plots)} парцела в ${districts} ${districts === 1 ? "квартал" : "квартала"} · ${built} застроени · ${farms} ферми · ${works} фирми · ${piers} кейове`,
    allOnMap: "Всички на картата",
    search: "Адрес или квартал",
    allDistricts: "Всички квартали",
    filters: { all: "Всички", empty: "Свободна земя", built: "Застроени", farm: "Ферми", works: "Фирми", pier: "Кейове" } as Record<string, string>,
    noLand: ["Още нямате земя. Отворете ", "картата на света", " и купете парцел."] as [string, string, string],
    floors: (f: number): string => `${f} етажа`,
    foundation: "Основи",
    cottage: "Къщичка",
    access: { private: "частен", public: "обществен" } as Record<string, string>,
    onMap: "На картата",
    openPlot: "Отвори парцела",
    noMatch: "Няма съвпадащи парцели.",
  },
  invite: {
    title: "Доведете съсед",
    viaPlay: (handle: string, gift: number, reward: number) => `Споделете AquaTerra с приятел. Когато се регистрира и посочи вас, @${handle}, получава веднага ${n(gift)} Tide. Когато направи първата си покупка, вие получавате ${n(reward)} Tide.`,
    play: (b: number, bd: number, a: number, ad: number) => `Ако приятелят ви играе в ${bd} различни дни, получава още ${n(b)}. Ако играе ${ad} дни през първите две седмици и има парцел, вие също получавате ${n(a)}.`,
    rules: (d: number) => `Наградата за покупка идва ${d} дни след покупката. Подарените Tide се харчат в света и не могат да се изпращат.`,
    viaLink: (gift: number, reward: number) => `Приятел, който се присъедини с вашата връзка, получава веднага ${n(gift)} Tide. Когато направи първата си покупка, вие получавате ${n(reward)} Tide.`,
    copy: "Копирай поканата",
    copied: "Копирано",
    share: "Сподели",
    shareText: (handle: string, gift: number) => `Ела при мен в AquaTerra World, жив симулационен свят. Изтегли приложението, регистрирай се и посочи мен, @${handle}, в Портфейл → Доведете съсед: получаваш ${n(gift)} Tide отгоре.`,
    shareLink: (gift: number) => `Ела при мен в AquaTerra World, жив симулационен свят. Регистрирай се с моята връзка и получи ${n(gift)} Tide отгоре:`,
    placeholder: "Кой ви покани? @име на приятел",
    getGift: "Вземи подарък",
    gift: (v: number) => `Подарък за добре дошли: +${n(v)} Tide`,
    invitedBy: (who: string) => `Поканен от ${who}`,
    stats: (joined: number, settled: number, earned: number) => `Присъединили се с поканата ви: ${n(joined)} · заселили се: ${n(settled)} · спечелени: ${n(earned)} Tide`,
    youWereInvited: (who: string) => ` · поканени сте от ${who}`,
    errors: {
      not_found: "Няма жител с това име.",
      self: "Това е вашето име.",
      already: "Вече посочихте приятеля, който ви покани.",
      too_late: "Приятел може да се посочи само в първите ви дни в света.",
      full: "Този приятел вече е поканил максималния брой съседи.",
      disabled: "Поканите са временно спрени.",
    } as Record<string, string>,
  },
  webPush: {
    title: "Бъдете в течение",
    body: "Получавайте известие, когато започне бонус за Tide, пристигне Звездният керван или буря удари брега.",
    turnOn: "Включи",
    notNow: "Не сега",
    close: "Затвори",
    on: "Известията са включени. Ще ви казваме за бонуси за Tide, Звездния керван и бурите.",
  },
  plot: {
    workers: "Работници",
    lives: (people: number): string => `${people} ${people === 1 ? "човек живее" : "души живеят"} тук и работят във фирмите и фермите на собственика.`,
    company: "Фирма",
    buildPier: "Построй кей",
    materials: "Материали",
    storeCovers: (v: number) => `Складът ви покрива ${n(v)} TIDE от тях.`,
    depot: "Липсващите идват от Строителното депо, включени в цената.",
    industry: "Индустрия",
    workforce: "Работна сила и поръчки на града",
    jobs: (workers: number, jobs: number, pct: number) => `${workers} от ${jobs} работни места заети · производство ${pct}%`,
    moreHomes: ". Повече домове носят повече работници.",
    demolish: (pct: number) => `Събарянето връща ${pct}% от материалите и от 1 до 12 инструмента в склада ви.`,
  },
  firstResident: {
    label: "Пръв жител",
    about: "Един от първите заселници на AquaTerra. Първата ви покупка на Tide носи подарък Фар на NICS за парцела ви.",
    buyNote: "Подарък за пръв жител: първата ви покупка на Tide носи и Фар на NICS за парцела ви (веднъж на жител).",
  },
  promoTitle: (pct: number) => `Бонус за Tide: +${pct}%`,
  promoToast: (pct: number, from: string, to: string) => `Всеки пакет Tide идва с ${pct}% допълнителен Tide (${from} → ${to}). Ограничено време.`,
  promoGet: "Вземи Tide",
  promo: (pct: number, ends: string) => `Всеки пакет Tide идва с ${pct}% допълнителен Tide, добавен в портфейла ви с покупката. Свършва след ${ends}.`,
  planet: { loading: "Планетата се зарежда…", none: "Няма планета с този номер." },
  notFound: { text: "Опа! Страницата не е намерена", home: "Към началото" },
  state: { ideas: "Идеи за NICS", rich: "Най-богатите жители", ideasTitle: "Идеи от жителите.", ideasBody: "NICS AI събира идеите на жителите за света и ги предава на Съвета. Съветът ги подлага на гласуване, а жителите решават." },
};
