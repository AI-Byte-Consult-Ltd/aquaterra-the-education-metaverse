import type { CensusStrings } from "./strings";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

export const bg: CensusStrings = {
  n,
  span,
  title: "Класация на кварталите",
  short: "Класация на кварталите",
  intro:
    "Кой квартал е най-жив? Всеки дом на притежаван парцел носи жители на града, всяка ферма и производство носят работни места. Всяка седмица преброяването записва класацията: собствениците на земя в първия квартал и в квартала с най-голям скок си поделят награда от Резерва.",
  census: (k) => `Преброяване №${k}`,
  nextIn: (s) => `Следващото преброяване след ${s}`,
  prizes: (top, rising) => `🥇 ${n(top)} TIDE за първия квартал · 🚀 ${n(rising)} TIDE за най-големия скок`,
  lastAwards: "Последно преброяване",
  award: { top: "Първо място", rising: "Най-голям скок" },
  awardLine: (tide, owners) => `${n(tide)} TIDE за ${owners} ${owners === 1 ? "собственик" : "собственици"}`,
  youWon: (all, last) => `Спечели ${n(all)} TIDE от преброявания${last ? ` (${n(last)} последния път)` : ""}`,
  people: "жители",
  jobs: "работни места",
  owners: "собственици",
  owned: (p, t) => `${n(p)} / ${n(t)} притежавани парцела`,
  mine: (k) => `Притежаваш ${k}`,
  levels: ["Граница", "Селище", "Градче", "Град", "Метрополис"],
  onlyMine: "Моите квартали",
  all: "Всички квартали",
  empty: "Помогни на квартала си да се изкачи: строй домове, започни ферми и производства.",
  toMap: "Намери земя на картата",
};
