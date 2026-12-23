/** Texts of chapter 1, "The extra light". Written by Alexander in Russian; the other languages follow his approval. */
import type { Language } from "@/i18n/translations";
import type { StoryError } from "./api";
import type { Speaker } from "./Portraits";

export interface Line { /** Nobody speaks: what the resident sees. */ who: Speaker | null; text: string }
export interface Talk {
  title: string;
  before: Line[];
  /** What the resident can ask; `reply` is the only thing the choice changes. */
  answers: { label: string; reply?: Line }[];
  after: Line[];
}

export interface StoryStrings {
  names: Record<Speaker, string>;
  /** Where the heroes come from; they are not residents. */
  mark: string;
  /** Said by a hero in a line of plain text. */
  says: (name: string, text: string) => string;
  next: string;
  close: string;
  count: {
    ask: string; button: string;
    /** What the count gives, from the real map. */
    counted: (lanterns: number, homes: number) => string;
    more: string; none: string; again: string; snores: string; go: string;
    asleep: string; boat: string; unknown: string; written: string; book: string;
  };
  extra: string;
  bookTitle: string;
  bookGuest: { head: string; body: string };
  bookMe: (number: number) => string;
  bookBody: (name: string, district: string, lantern: boolean) => string;
  bookNote: string;
  day: (n: number) => string;
  talks: Talk[];
  /** The seventh day: the word on the paper and its translation. */
  paper: string;
  /** The fifth day: answer the sign with my own lantern. */
  answerSign: string;
  sitDown: string;
  tomorrow: string;
  pillCount: string;
  pillTalk: string;
  pillEnd: string;
  blink: string;
  blinkTo: (name: string) => string;
  blinkText: string;
  blinkDone: string;
  sent: string;
  /** The caption of the sign, for everyone who does not see it blink. */
  sign: string;
  greeting: (name: string) => string;
  tower: { title: string; count: (signals: number, goal: number) => string; text: string; lit: string; far: string; word: string; names: string; showName: string; showText: string };
  end: { more: string; again: string; sings: string; boat: string };
  errors: Record<StoryError, string>;
}

const num = (v: number) => v.toLocaleString("ru");
const guest = (text: string): Line => ({ who: "guest", text });
const neda = (text: string): Line => ({ who: "neda", text });
const nics = (text: string): Line => ({ who: "nics", text });
const see = (text: string): Line => ({ who: null, text });

const ru: StoryStrings = {
  names: { guest: "Гость", neda: "Неда", nics: "NICS" },
  mark: "Из книги «Появление»",
  says: (name, text) => `${name}: ${text}`,
  next: "Дальше",
  close: "Закрыть",
  count: {
    ask: "Сосчитай, пожалуйста, фонари. Мне нужен второй счёт.",
    button: "Сосчитать",
    counted: (l, h) => `Фонарей: ${num(l)}. Домов: ${num(h)}.`,
    more: "Не трудись, я уже сосчитала. На один больше, чем домов.",
    none: "Домов ноль, фонарей один. Вот с этого, наверное, города и начинаются.",
    again: "Пересчитай.",
    snores: "Он в лодке. И он храпит.",
    go: "Подойти к лодке",
    asleep: "В лодке спит молодой человек в светлом плаще и высоких ботинках цвета бордо.",
    boat: "Лодка чужая. Ботинки сухие. Спрашивается, как он приплыл.",
    unknown: "Я не знаю, кто это. Я проверил всё, что умею проверять.",
    written: "Тогда запишем как есть. Гость.",
    book: "Книга гостей",
  },
  extra: "И один огонь на воде",
  bookTitle: "Книга гостей",
  bookGuest: { head: "Без номера", body: "Пришёл с моря. Имени не назвал. При себе: камень чёрный, камень белый, лист пустой. Храпит." },
  bookMe: (k) => `Номер ${num(k)}`,
  bookBody: (name, district, lantern) => `Имя: ${name}. Район: ${district}. Фонарь: ${lantern ? "горит" : "место оставлено"}.`,
  bookNote: "Это ты. Я записываю всех, кто остался. Кто не остался, тех тоже, но карандашом.",
  day: (k) => `День ${k}`,
  talks: [
    {
      title: "Хлеб",
      before: [guest("Простите, вы случайно не знаете, кто я? Нет? Жаль. Вы четвёртый, кого я спрашиваю. Первые три были чайки.")],
      answers: [
        { label: "Вы голодны?", reply: guest("Ужасно. Это единственное, что я знаю о себе наверняка.") },
        { label: "Как вы сюда попали?", reply: guest("Увидел свет. Много маленьких огней в ряд. Подумал: там, где столько людей не спит, кто-нибудь меня накормит.") },
      ],
      after: [guest("Один человек однажды дал мне хлеб и не взял денег. Он сказал слово, которое я запомнил. Мисафир. Кажется, это значит «гость».")],
    },
    {
      title: "Карманы",
      before: [guest("Я провёл опись имущества. Два камня и лист бумаги, на котором ничего не написано. Богатым меня не назовёшь, зато и список короткий.")],
      answers: [
        { label: "Покажите камни", reply: guest("Смотрите. Только не уроните. Не знаю почему, но мне страшно, когда они далеко друг от друга.") },
        { label: "А что на листе?", reply: guest("Ничего. Но я его почему-то берегу. Так берегут место за столом.") },
      ],
      after: [guest("Чёрный сегодня тёплый. Вчера был тёплый белый. Я решил не спрашивать.")],
    },
    {
      title: "Кошка",
      before: [guest("Она пришла утром и села так, будто я опоздал. Я извинился. По-турецки. Я не знал, что умею.")],
      answers: [
        { label: "Что она ответила?", reply: guest("Что рыбу здесь продают свежую, а гостей кормят плохо. Возможно, я перевожу неточно.") },
        { label: "Как её зовут?", reply: guest("Она знает, как её зовут. Из нас двоих ей повезло больше.") },
      ],
      after: [guest("Откуда-то я помню дом, где таких было одиннадцать. И хозяйка смеялась. Больше ничего не помню, только смех.")],
    },
    {
      title: "Узел",
      before: [guest("Утром я завязал лодку. Подошла Неда, посмотрела на узел и молча ушла. Я сделал что-то не то?")],
      answers: [
        { label: "Спрошу у неё" },
        { label: "Кто вас научил?", reply: guest("Руки. Голова в этом не участвовала.") },
      ],
      after: [neda("Так вязала моя мать. Больше никто. Она ушла на лодке в туман, когда мне было семь. Тридцать один год назад.")],
    },
    {
      title: "Сигнал",
      before: [
        see("Фонарь на лодке мигает: два долгих, короткий, пауза, долгий."),
        guest("Я не трогал его. Честное слово. Он сам. Или это я, но тогда мне об этом не сообщили."),
        neda("Это «спокойной ночи». Так мать желала мне спокойной ночи с того конца причала. Откуда это у тебя?"),
        guest("Не помню. Простите. Я бы очень хотел помнить именно это."),
      ],
      answers: [],
      after: [nics("Я зажёг бы башню, чтобы ответить дальше. Но для маяка одного меня мало. Нужны вы все.")],
    },
    {
      title: "Цикорий",
      before: [see("На дне лодки лежит голубой цветок."), guest("Нашёл под сиденьем. Он свежий. А я здесь почти неделю.")],
      answers: [
        { label: "Что это за цветок?", reply: guest("Неда говорит, цикорий. Говорит и смотрит не на цветок, а на туман.") },
        { label: "Может, его кто-то принёс?", reply: guest("Может. Но кошка всю ночь спала у лодки и ни на кого не зашипела.") },
      ],
      after: [nics("Я не нашёл цикория ни на одном нашем берегу. Это всё, что я знаю. Остальное было бы догадкой.")],
    },
    {
      title: "Слово",
      before: [guest("Посмотрите на лист. Вчера он был пустой.")],
      answers: [
        { label: "Когда что?", reply: guest("Вот именно. Кто-то начал фразу и не закончил. Терпеть этого не могу. Кажется, я и сам так делаю.") },
        { label: "Вы это написали?", reply: guest("Почерк не мой. Хотя я не уверен, что знаю свой почерк.") },
      ],
      after: [guest("Знаете, я всё спрашивал, кто я. А вы ни разу не попросили меня уйти, пока я не отвечу. Спасибо. Я, пожалуй, посижу ещё.")],
    },
  ],
  paper: "Когда",
  answerSign: "Ответить фонарём",
  sitDown: "Сесть рядом с Гостем",
  tomorrow: "Гость смотрит на воду. Завтра он расскажет ещё",
  pillCount: "Неда просит пересчитать фонари",
  pillTalk: "Гость ждёт на причале",
  pillEnd: "Неда снова считает фонари",
  blink: "Мигнуть",
  blinkTo: (name) => `Мигнуть: ${name}`,
  blinkText: "Один огонёк в день, городу или соседу. Каждый приближает свет First Light Tower.",
  blinkDone: "Сегодня твой свет уже в море",
  sent: "Твой свет ушёл в море",
  sign: "Два долгих, короткий, пауза, долгий: спокойной ночи",
  greeting: (name) => `${name} желает тебе спокойной ночи`,
  tower: {
    title: "Город зажигает маяк",
    count: (s, g) => `${num(s)} из ${num(g)}`,
    text: "Каждый сигнал фонарём прибавляет башне один огонёк.",
    lit: "First Light Tower горит. Посмотри на море",
    far: "Свет ушёл дальше, чем я вижу. Я не знаю, кто его заметит. Мне хочется, чтобы кто-нибудь заметил.",
    word: "Когда",
    names: "Кто помог её зажечь",
    showName: "Показать моё имя на башне",
    showText: "Имя увидят все. Его можно убрать в любой момент.",
  },
  end: {
    more: "Ещё один.",
    again: "Пересчитай.",
    sings: "Он движется. И там поют.",
    boat: "На горизонте вторая лодка. В ней Ферхат, Кемаль и кто-то с очень большим сундуком.",
  },
  errors: {
    session: "Войдите ещё раз.",
    not_yet: "Гость смотрит на воду. Завтра он расскажет ещё",
    neighbour: "Этому дому пока нельзя мигнуть.",
    tomorrow: "Сегодня твой свет уже в море",
    network: "Нет связи. Попробуйте ещё раз.",
  },
};

const ALL: Partial<Record<Language, StoryStrings>> = { ru };
export const storyStrings = (language: Language): StoryStrings => ALL[language] ?? ru;
