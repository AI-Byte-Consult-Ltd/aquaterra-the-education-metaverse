import type { RichStrings } from "./strings";

const n = (v: number) => v.toLocaleString("en");
const tide = (v: number) => `${n(v)} TIDE`;

export const bg: RichStrings = {
  tide,
  title: "Най-богатите жители",
  intro:
    "Всеки жител на AquaTerra World, подреден по нетно богатство в Tide. На живо от градския регистър: нищо тук не е приблизително.",
  formula: "Нетно богатство = TIDE в портфейла + земя по платената цена + пари, вложени в сгради + закупен транспорт (гари, пристанища, летища, пътища) + банков депозит − непогасен банков дълг.",
  rank: "#",
  resident: "Жител",
  worth: "Нетно богатство",
  tide_: "TIDE",
  land: "Земя",
  buildings: "Сгради",
  bank: "Банка",
  unnamed: "Жител без име",
  founder: "Основател",
  plots: (k) => `${n(k)} ${k === 1 ? "парцел" : "парцела"}`,
  houses: (k) => `${n(k)} построени`,
  debt: (v) => `дълг ${tide(v)}`,
  transport: (v, k) => `транспорт ${tide(v)} · ${k} ${k === 1 ? "линия" : "линии"}`,
  deposit: (v) => `депозит ${tide(v)}`,
  total: (k) => `${n(k)} ${k === 1 ? "жител" : "жители"} с имот`,
  updated: (at) => `Обновено ${new Date(at).toLocaleString("bg", { dateStyle: "medium", timeStyle: "short" })}`,
  empty: "Още никой не притежава нищо. Бъди първият.",
  error: "Регистърът не отговаря в момента. Опитай отново след минута.",
  retry: "Опитай отново",
  join: "Стани жител",
  join2: "Регистрирай се с имейла си, получи 1 000 TIDE и купи първия си парцел.",
  world: "Отвори света",
  back: "Обратно в света",
};
