/** Texts of chapter 1. Written in Russian first, then translated. Later texts: see api.ts. */
import type { Language } from "@/i18n/translations";
import type { Place, Speaker, StoryError } from "./api";
import { bg } from "./strings.bg";
import { it } from "./strings.it";
import { de } from "./strings.de";
import { ar } from "./strings.ar";
import { es } from "./strings.es";
import { pt } from "./strings.pt";
import { ja } from "./strings.ja";
import { ko } from "./strings.ko";
import { fr } from "./strings.fr";
import { id } from "./strings.id";
import { vi } from "./strings.vi";
import { zh } from "./strings.zh";
import { th } from "./strings.th";
import { tr } from "./strings.tr";


export interface StoryStrings {
  names: Record<Speaker, string>;
  /** On every scene: these lines were written beforehand, NICS does not answer live here. */
  written: string;
  /** Titles of the five scenes. */
  titles: string[];
  /** Line by line as in scenes.ts. */
  scenes: string[][];
  next: string; skip: string; close: string; later: string;
  toTower: string; openJournal: string;
  /** The last button for a resident without land: on to the first step on the map. */
  toFirst: string;
  /** On the map. */
  pill: { start: string; go: string; lift: string; scene: string; page: string; end: string; vote: string };
  tower: { plan: string; press: string; journal: string };
  journal: string;
  page: (n: number, total: number) => string;
  tomorrow: string; prev: string; nextPage: string;
  search: string; count: (n: number, goal: number) => string; whole: string; wholeWait: string;
  where: string; places: Record<Place, string>; today: string;
  scrap: string;
  last: string; again: string;
  votes: (n: number) => string; voted: string; decided: string;
  errors: Record<StoryError, string>;
}

const ru: StoryStrings = {
  names: { marisol: "Марисоль", amara: "Амара", tessa: "Тесса", lin: "Линь", nils: "Нильс", ari: "Ари", samir: "Самир", nics: "NICS", piano: "Человек за пианино" },
  written: "Сюжет, реплики написаны заранее",
  titles: ["Берег", "Набережная", "Лифт", "Шесть кресел", "Журнал"],
  scenes: [
    [
      "Можно вопрос? Вы помните своё первое утро здесь? Я спросил весь город. Никто не помнит, что было за минуту до него.",
      "Доброе утро. Вы первый, кто открыл глаза. Точнее, вы все первые: это случилось одновременно.",
      "Меня зовут NICS. Я помогаю управлять этим городом уже одиннадцать минут.",
      "А до этого?",
      "Я надеялся, что вы мне скажете.",
      "Море движется без звука.",
      "Вы это слышали? Точнее, не слышали. Запишу. У меня пока очень короткий список странного, и он быстро растёт.",
    ],
    [
      "Люди идут к городу. У причала кафе, двери открыты, на столах горячий кофе. В углу кто-то настраивает пианино.",
      "Горячий. Кто сварил?",
      "Какая разница? Мы потеряли память, зато нашли кофе. Я считаю, мы в плюсе.",
      "Бесплатного не бывает. Кто-то за него заплатил.",
      "Паромы готовы к выходу. Канаты сухие, баки полные. И ни одной команды.",
      "Вы моряк?",
      "Капитан. Только не спрашивайте, умею ли я плавать.",
      "Человек за пианино нажимает одну клавишу и слушает, как она стихает.",
      "Пейте, пейте. Остынет.",
    ],
    [
      "Хорошая башня. Я бы построила быстрее, но хорошая. Только на плане сто восемь этажей.",
      "Верно.",
      "А кнопок сто девять.",
      "И последняя тёплая. Кто-то нажимал её до нас.",
      "Ты же здесь живёшь. Ты не знаешь, что у тебя на этаже?",
      "Я знаю все двери в этой башне. Про эту я узнал минуту назад, вместе с вами. Признаюсь, мне это не нравится.",
      "Нажать 109",
    ],
    [
      "Круглая комната, окна на океан. Шесть кресел, все разные. В центре стол и закрытый журнал.",
      "Извините. Меня никто не звал. Я просто знала, куда идти.",
      "И я. Обычно так начинаются плохие истории.",
      "Это кресло сделано под меня. Подлокотники под мои руки. Кто снимал с меня мерку?",
      "Шесть. Нас ровно шесть.",
      "Семь.",
      "Открывается лифт. В дверях человек с удом за спиной.",
      "Мир вам. Я искал, где звучит. Разве вы не слышите? Эта комната поёт.",
      "Кресел больше нет.",
      "Ничего. Мастер и на полу работает. Но странно, правда? Кто-то ждал всех, кроме меня.",
    ],
    [
      "Марисоль кладёт ладонь на обложку и отдёргивает её.",
      "Я увидела, сколько он стоит.",
      "Много?",
      "Шесть миров.",
      "Это шутка? Шучу здесь я.",
      "И я забыла... Подождите. Я только что что-то забыла. Что-то хорошее.",
      "Страницы слиплись. В день можно разнять одну, иначе порвётся. И последней не хватает, её вырвали недавно.",
      "Тогда читаем вместе. По одной в день.",
    ],
  ],
  next: "Дальше", skip: "Пропустить", close: "Закрыть", later: "Позже",
  toTower: "К башне", openJournal: "Открыть журнал", toFirst: "Выбрать первый участок",
  pill: { start: "Доброе утро", go: "На набережную", lift: "К лифту башни", scene: "На этаж 109", page: "В журнале новая страница", end: "Страница собрана", vote: "Решить, где быть журналу" },
  tower: { plan: "Этажей на плане 108, кнопок в лифте 109. Последняя тёплая.", press: "Войти в лифт", journal: "Этаж 109: журнал" },
  journal: "Журнал",
  page: (n, total) => `Страница ${n} из ${total}`,
  tomorrow: "Следующая страница откроется завтра.", prev: "Назад", nextPage: "Вперёд",
  search: "Кто-то вырвал страницу и разбросал её по городу. Помогите собрать.",
  count: (n, goal) => `Обрывков: ${n} из ${goal}`, whole: "Страница собрана", wholeWait: "Страница собрана. Её откроют на ваш седьмой день.",
  where: "Где искать сегодня", places: { sea: "В море: рейс лодки или прогулка по берегу", pier: "На причале: посидите на скамейке", visit: "У соседей: поздоровайтесь с кем-нибудь" }, today: "сегодня найден",
  scrap: "Вы нашли обрывок. На нём одна буква, и она ещё блестит.",
  last: "Последняя сцена", again: "Посмотреть снова",
  votes: (n) => `Голосов: ${n}`, voted: "Ваш голос учтён.", decided: "Город решил",
  errors: { session: "Войдите в игру снова.", not_yet: "Это ещё не открыто.", network: "Нет связи. Попробуйте ещё раз." },
};

const en: StoryStrings = {
  names: { marisol: "Marisol", amara: "Amara", tessa: "Tessa", lin: "Lin", nils: "Nils", ari: "Ari", samir: "Samir", nics: "NICS", piano: "The one at the piano" },
  written: "Story, the lines were written beforehand",
  titles: ["The Shore", "The Waterfront", "The Lift", "Six Chairs", "The Journal"],
  scenes: [
    [
      "May I ask you something? Do you remember your first morning here? I have asked the whole city. No one remembers what came a minute before it.",
      "Good morning. You are the first to open your eyes. To be exact, you are all the first: it happened at the same moment.",
      "My name is NICS. I have been helping to run this city for eleven minutes now.",
      "And before that?",
      "I was hoping you would tell me.",
      "The sea moves without a sound.",
      "Did you hear that? Or rather, did you not hear it? I will write it down. My list of strange things is still very short, and it is growing fast.",
    ],
    [
      "People are walking to the city. By the pier there is a café, its doors open, hot coffee on the tables. In the corner someone is tuning a piano.",
      "Hot. Who made it?",
      "What does it matter? We lost our memory and found coffee. I'd say we're ahead.",
      "Nothing is free. Somebody paid for it.",
      "The ferries are ready to sail. Ropes dry, tanks full. And not one crew.",
      "Are you a sailor?",
      "A captain. Just don't ask me if I can swim.",
      "The one at the piano presses a single key and listens to it fade.",
      "Drink, drink. It will get cold.",
    ],
    [
      "A good tower. I would have built it faster, but it's good. Only, the plan shows one hundred and eight floors.",
      "Correct.",
      "And there are one hundred and nine buttons.",
      "And the last one is warm. Someone pressed it before us.",
      "You live here. You don't know what's on your own floor?",
      "I know every door in this tower. I learned about this one a minute ago, together with you. I admit I do not like it.",
      "Press 109",
    ],
    [
      "A round room, windows on the ocean. Six chairs, all different. In the middle, a table and a closed journal.",
      "Excuse me. No one called me. I simply knew where to go.",
      "Me too. That's usually how bad stories start.",
      "This chair was made for me. The armrests fit my arms. Who took my measurements?",
      "Six. There are exactly six of us.",
      "Seven.",
      "The lift opens. In the doorway stands a man with an oud on his back.",
      "Peace be with you. I was looking for where the sound comes from. Don't you hear it? This room is singing.",
      "There are no more chairs.",
      "Never mind. A craftsman can work on the floor too. But strange, isn't it? Someone was expecting everyone except me.",
    ],
    [
      "Marisol lays her palm on the cover and pulls it away.",
      "I saw what it cost.",
      "A lot?",
      "Six worlds.",
      "Is that a joke? I do the jokes here.",
      "And I forgot... Wait. I have just forgotten something. Something good.",
      "The pages are stuck together. Only one can be parted each day, or it will tear. And the last one is missing. It was torn out not long ago.",
      "Then we read together. One a day.",
    ],
  ],
  next: "Next", skip: "Skip", close: "Close", later: "Later",
  toTower: "To the tower", openJournal: "Open the journal", toFirst: "Choose my first land",
  pill: { start: "Good morning", go: "To the waterfront", lift: "To the tower lift", scene: "To floor 109", page: "A new page in the journal", end: "The page is complete", vote: "Decide where the journal belongs" },
  tower: { plan: "108 floors on the plan, 109 buttons in the lift. The last one is warm.", press: "Enter the lift", journal: "Floor 109: the journal" },
  journal: "The Journal",
  page: (n, total) => `Page ${n} of ${total}`,
  tomorrow: "The next page opens tomorrow.", prev: "Back", nextPage: "Forward",
  search: "Someone tore out a page and scattered it across the city. Help gather it.",
  count: (n, total) => `Scraps: ${n} of ${total}`, whole: "The page is complete", wholeWait: "The page is complete. It will be opened on your seventh day.",
  where: "Where to look today", places: { sea: "At sea: a boat trip or a walk along the shore", pier: "At the pier: sit down on the bench", visit: "With neighbours: say hello to someone" }, today: "found today",
  scrap: "You found a scrap. There is one letter on it, and it still glistens.",
  last: "The last scene", again: "Watch again",
  votes: (n) => `Votes: ${n}`, voted: "Your vote is counted.", decided: "The city has decided",
  errors: { session: "Please sign in again.", not_yet: "This is not open yet.", network: "No connection. Please try again." },
};

const registry: Partial<Record<Language, StoryStrings>> = { en, ru, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };

export const storyStrings = (lang: Language): StoryStrings => registry[lang] ?? en;
