import type { Language } from "@/i18n/translations";
import { bg } from "./strings.bg";
import { it } from "./strings.it";
import { es } from "./strings.es";
import { pt } from "./strings.pt";
import { ja } from "./strings.ja";
import { ko } from "./strings.ko";
import { de } from "./strings.de";
import { ar } from "./strings.ar";
import { th } from "./strings.th";
import { tr } from "./strings.tr";

const n = (v: number) => Math.round(v).toLocaleString("en");
const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

const en = {
  n,
  span,
  title: "District Rating",
  short: "District Rating",
  intro:
    "Which district is the most alive? Every home on an owned plot brings city residents, every farm and works brings jobs. Each week the census writes the rating down: landowners of the first district and of the district that climbed the most share a prize from the Reserve.",
  census: (k: number) => `Census #${k}`,
  nextIn: (s: string) => `Next census in ${s}`,
  prizes: (top: number, rising: number) => `🥇 ${n(top)} TIDE for the first district · 🚀 ${n(rising)} TIDE for the biggest climb`,
  lastAwards: "Last census",
  award: { top: "First place", rising: "Biggest climb" } as Record<string, string>,
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE to ${owners} landowner${owners === 1 ? "" : "s"}`,
  youWon: (all: number, last: number) => `You earned ${n(all)} TIDE from censuses${last ? ` (${n(last)} last time)` : ""}`,
  people: "residents",
  jobs: "jobs",
  owners: "owners",
  owned: (p: number, t: number) => `${n(p)} / ${n(t)} plots owned`,
  mine: (k: number) => `You own ${k}`,
  levels: ["Frontier", "Settlement", "Town", "City", "Metropolis"],
  onlyMine: "My districts",
  all: "All districts",
  empty: "Help your district climb: build homes, start farms and works.",
  toMap: "Find land on the map",
};

export type CensusStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const vi: CensusStrings = {
  n, span, title: "Xếp hạng Quận", short: "Xếp hạng Quận",
  intro: "Quận nào sôi động nhất? Mỗi ngôi nhà trên lô có chủ mang cư dân đến thành phố, mỗi nông trại và xưởng mang lại việc làm. Mỗi tuần cuộc điều tra ghi lại bảng xếp hạng: chủ đất của quận đứng đầu và quận tăng hạng nhiều nhất chia nhau giải thưởng từ Quỹ Dự trữ.",
  census: (k: number) => `Điều tra #${k}`, nextIn: (s: string) => `Lần điều tra tiếp theo sau ${s}`,
  prizes: (top: number, rising: number) => `🥇 ${n(top)} TIDE cho quận đứng đầu · 🚀 ${n(rising)} TIDE cho quận tăng hạng nhiều nhất`,
  lastAwards: "Lần điều tra trước", award: { top: "Hạng nhất", rising: "Tăng hạng nhiều nhất" },
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE cho ${owners} chủ đất`,
  youWon: (all: number, last: number) => `Bạn đã nhận ${n(all)} TIDE từ các cuộc điều tra${last ? ` (lần trước ${n(last)})` : ""}`,
  people: "cư dân", jobs: "việc làm", owners: "chủ đất",
  owned: (p: number, t: number) => `${n(p)} / ${n(t)} lô có chủ`, mine: (k: number) => `Bạn sở hữu ${k}`,
  levels: ["Biên cương", "Khu định cư", "Thị trấn", "Thành phố", "Đô thị lớn"],
  onlyMine: "Quận của tôi", all: "Tất cả quận",
  empty: "Giúp quận của bạn tăng hạng: xây nhà, mở nông trại và xưởng.", toMap: "Tìm đất trên bản đồ",
};
const zh: CensusStrings = {
  n, span, title: "區域排名", short: "區域排名",
  intro: "哪個區最有活力？有主地塊上的每棟房子帶來城市居民，每座農場和工廠帶來工作機會。每週普查記錄排名：第一名區域和排名上升最多區域的地主，分享儲備發放的獎金。",
  census: (k: number) => `第 ${k} 次普查`, nextIn: (s: string) => `${s} 後下次普查`,
  prizes: (top: number, rising: number) => `🥇 第一名區域 ${n(top)} TIDE · 🚀 上升最多 ${n(rising)} TIDE`,
  lastAwards: "上次普查", award: { top: "第一名", rising: "上升最多" },
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE 發給 ${owners} 位地主`,
  youWon: (all: number, last: number) => `你從普查中獲得 ${n(all)} TIDE${last ? `（上次 ${n(last)}）` : ""}`,
  people: "居民", jobs: "工作", owners: "地主",
  owned: (p: number, t: number) => `${n(p)} / ${n(t)} 塊地有主`, mine: (k: number) => `你擁有 ${k} 塊`,
  levels: ["邊疆", "聚落", "城鎮", "城市", "大都會"],
  onlyMine: "我的區域", all: "所有區域",
  empty: "幫你的區域提升排名：蓋房子、開農場和工廠。", toMap: "在地圖上找地",
};
const id: CensusStrings = {
  n, span, title: "Peringkat Distrik", short: "Peringkat Distrik",
  intro: "Distrik mana yang paling hidup? Setiap rumah di petak bertuan membawa penduduk kota, setiap pertanian dan pabrik membawa lapangan kerja. Setiap minggu sensus mencatat peringkatnya: pemilik tanah di distrik teratas dan distrik yang naik paling tinggi berbagi hadiah dari Cadangan.",
  census: (k: number) => `Sensus #${k}`, nextIn: (s: string) => `Sensus berikutnya dalam ${s}`,
  prizes: (top: number, rising: number) => `🥇 ${n(top)} TIDE untuk distrik teratas · 🚀 ${n(rising)} TIDE untuk kenaikan terbesar`,
  lastAwards: "Sensus terakhir", award: { top: "Peringkat pertama", rising: "Kenaikan terbesar" },
  awardLine: (tide: number, owners: number) => `${n(tide)} TIDE untuk ${owners} pemilik tanah`,
  youWon: (all: number, last: number) => `Kamu mendapat ${n(all)} TIDE dari sensus${last ? ` (${n(last)} terakhir kali)` : ""}`,
  people: "penduduk", jobs: "pekerjaan", owners: "pemilik",
  owned: (p: number, t: number) => `${n(p)} / ${n(t)} petak bertuan`, mine: (k: number) => `Kamu memiliki ${k}`,
  levels: ["Perbatasan", "Permukiman", "Kota kecil", "Kota", "Metropolis"],
  onlyMine: "Distrikku", all: "Semua distrik",
  empty: "Bantu distrikmu naik peringkat: bangun rumah, buka pertanian dan pabrik.", toMap: "Cari tanah di peta",
};

const fr: CensusStrings = {
  n,
  span,
  title: "Classement des quartiers",
  short: "Classement des quartiers",
  intro: "Quel quartier est le plus vivant ? Chaque maison sur une parcelle possédée attire des habitants, chaque ferme et usine crée des emplois. Chaque semaine, le recensement inscrit le classement : les propriétaires du premier quartier et du quartier qui a le plus progressé se partagent un prix de la Réserve.",
  census: (k) => `Recensement n° ${k}`,
  nextIn: (s) => `Prochain recensement dans ${s}`,
  prizes: (top, rising) => `🥇 ${n(top)} TIDE pour le premier quartier · 🚀 ${n(rising)} TIDE pour la plus forte progression`,
  lastAwards: "Dernier recensement",
  award: { top: "Première place", rising: "Plus forte progression" },
  awardLine: (tide, owners) => `${n(tide)} TIDE pour ${owners} propriétaire${owners === 1 ? "" : "s"}`,
  youWon: (all, last) => `Vous avez gagné ${n(all)} TIDE aux recensements${last ? ` (${n(last)} la dernière fois)` : ""}`,
  people: "habitants",
  jobs: "emplois",
  owners: "propriétaires",
  owned: (p, t) => `${n(p)} / ${n(t)} parcelles possédées`,
  mine: (k) => `Vous en possédez ${k}`,
  levels: ["Frontière", "Colonie", "Bourg", "Ville", "Métropole"],
  onlyMine: "Mes quartiers",
  all: "Tous les quartiers",
  empty: "Aidez votre quartier à progresser : construisez des maisons, lancez des fermes et des usines.",
  toMap: "Trouver un terrain sur la carte",
};

const registry: Partial<Record<Language, CensusStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const censusStrings = (lang: Language): CensusStrings => registry[lang] ?? en;
