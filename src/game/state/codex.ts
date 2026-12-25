import type { Language } from "@/i18n/translations";
import { ar } from "./codex.ar";
import { bg } from "./codex.bg";
import { de } from "./codex.de";
import { fr } from "./codex.fr";
import { id } from "./codex.id";
import { it } from "./codex.it";
import { es } from "./codex.es";
import { pt } from "./codex.pt";
import { ja } from "./codex.ja";
import { ko } from "./codex.ko";
import { vi } from "./codex.vi";
import { zh } from "./codex.zh";
import { th } from "./codex.th";
import { tr } from "./codex.tr";

/*
 * The Codex: one place in the app that explains how AquaTerra is governed. The constitution, how to win an office,
 * how a law is made, the statute book, the budget and how districts grow. Every number is passed in from the laws in
 * force, so the text never disagrees with the game. Rules themselves live in server/governance.
 */

export interface CodexNumbers {
  councilSeats: number; councilNeed: number; assemblySeats: number; founding: number; quorum: number; assemblyQuorum: number;
  signatures: number; signatureDays: number; votingDays: number; nominationDays: number; ballotDays: number;
  mayorAt: number; seatAt: number; guildAt: number; lotPer: number; councilAt: number;
  deputyDays: number; mayorDays: number; councilDays: number; directorDays: number;
  councilOfficeDays: number; councilVotes: number;
  payCouncil: number; payDirector: number; payDeputy: number; payMayor: number;
}

export type Chapter = "constitution" | "power" | "making" | "laws" | "budget" | "growth";
export const CHAPTERS: Chapter[] = ["constitution", "power", "making", "laws", "budget", "growth"];
export type Office = "deputy" | "lot" | "guild" | "mayor" | "council" | "director";
export type Decision = "first_field" | "farm_growth" | "farm_rest" | "storm_goal" | "council_votes" | "council_ladder" | "founder_veto";
export type GrowthStep = "live" | "work" | "build" | "together";

export interface CodexStrings {
  title: string;
  subtitle: string;
  motto: string;
  /** players: everyone who signed up; citizens: with a name and a home district, they vote. */
  facts: { players: string; citizens: string; districts: string; laws: string; treasury: string; reserve: string };
  open: string;
  next: string;
  chapters: Record<Chapter, { title: string; about: string }>;
  articles: (n: CodexNumbers) => { title: string; text: string[] }[];
  preamble: string;
  article: (n: number) => string;
  entrenched: string;
  amendments: string;
  noAmendments: string;
  rightsLink: string;
  offices: Record<Office, { title: string; how: (n: CodexNumbers) => string; does: string }>;
  term: (days: number) => string;
  salary: (tide: number) => string;
  electionsNow: string;
  noElections: string;
  standUntil: (d: string) => string;
  voteUntil: (d: string) => string;
  candidates: (n: number) => string;
  stand: string;
  vote: string;
  steps: (n: CodexNumbers) => { title: string; text: string }[];
  stepsNote: string;
  propose: string;
  filters: { all: string; vote: string; founder: string; ended: string };
  byVote: string;
  byFounder: string;
  replaced: string;
  emptyLaws: string;
  seeVote: string;
  readMore: string;
  decisions: Record<Decision, { title: string; text: string }>;
  /** Marks a value that a law sets now. */
  now: string;
  income30: string;
  spent30: string;
  budgetNote: string;
  allPayments: string;
  growthSteps: Record<GrowthStep, { title: string; text: string }>;
  closest: string;
  toMayor: (left: number) => string;
  toSeat: (left: number) => string;
  hasAll: string;
  founderLaw: string;
  founderLawHelp: string;
  founderLawDone: string;
  findNumber: string;
}

export const en: CodexStrings = {
  title: "Codex of AquaTerra",
  subtitle: "How this world is governed, and how you can govern it.",
  motto: "Built by its citizens",
  facts: { players: "Residents", citizens: "With a home district", districts: "Districts", laws: "Laws in force", treasury: "Treasury", reserve: "The Reserve" },
  open: "Open",
  next: "Next chapter",
  chapters: {
    constitution: { title: "Constitution", about: "The main rules that stand above every law" },
    power: { title: "How to win office", about: "Deputy, Mayor, Councillor, Director" },
    making: { title: "How a law is made", about: "From your idea to a rule of the game" },
    laws: { title: "Laws in force", about: "Votes of the citizens and decisions of the Founder" },
    budget: { title: "Budget", about: "What the State Treasury earns and pays" },
    growth: { title: "Growth", about: "How a district gets its Mayor and its voice" },
  },
  preamble: "We, the citizens of AquaTerra, build one world on land, at sea and in orbit, and we govern it together.",
  article: (n) => `Article ${n}`,
  entrenched: "Can never be changed",
  amendments: "Amendments",
  noAmendments: "No amendments yet. Citizens can propose one.",
  rightsLink: "Rights, duties and taxes of a citizen",
  articles: (n) => [
    { title: "Three permanent seats", text: ["Three seats of the Council are permanent: the Founder, NICS AI and a founding member. No vote can remove them."] },
    { title: "Citizens", text: ["Everyone who chooses a citizen name belongs to the Commonwealth and has a home district.", "One citizen, one vote. Coins, land and titles never buy votes."] },
    { title: "Rights", text: ["Every citizen may propose laws, sign petitions, vote and stand for office.", "Land and buildings are protected: only a law or an unpaid debt can take them."] },
    { title: "Citizens' Assembly", text: [`The Assembly has at least ${n.assemblySeats} seats: 60% for districts, 20% for guilds, 20% drawn by lot.`, `Until ${n.founding} deputies are seated, every resident votes in it.`] },
    { title: "Council of First Light", text: [`The Council has ${n.councilSeats} seats: three permanent and eight elected by the Assembly.`, `A decision needs 7 votes of 11, or the same share of the seats filled: ${n.councilNeed} now.`] },
    { title: "Laws", text: ["A law needs the votes of the Assembly and then of the Council. Silence is not consent.", "A law about a number changes the game by itself the moment it is adopted."] },
    { title: "Mayors and Directors", text: ["Every district with enough residents elects its Mayor.", "A President and three Directors carry out the laws. The Assembly and the Council appoint them."] },
    { title: "Guilds", text: [`A guild with ${n.guildAt} members has a seat in the Assembly. Its members elect the deputy. One guild, one seat.`] },
    { title: "Tide and the Treasury", text: ["There are 50,000,000 TIDE, and no one can make more.", "Taxes go to the State Treasury. Every payment of the state is public."] },
    { title: "The Founder", text: ["The Founder may make a decision without a vote. It goes into the statute book under the Founder's name.", "The Founder may repeal a law written in words. If a decision sets a number that is open to a vote, citizens can change it by law.", "Only the Founder may veto a proposal or an amendment, always with a reason that everyone can read. There is no veto on elections."] },
    { title: "NICS AI", text: ["NICS AI votes in the Council by public rules and gives a reason for every vote."] },
    { title: "Changing this Constitution", text: ["A change needs two thirds of the Assembly, the Council, and a vote of all citizens. Article 1 can never be changed."] },
  ],
  offices: {
    deputy: { title: "Deputy of a district", how: (n) => `A district gets its seat at ${n.seatAt} residents. Its residents elect the deputy.`, does: "Votes on every law in the Assembly." },
    guild: { title: "Deputy of a guild", how: (n) => `Join or found a guild. At ${n.guildAt} members it gets a seat, and its members elect the deputy.`, does: "Speaks for the guild in the Assembly." },
    lot: { title: "Deputy by lot", how: (n) => `Choose a citizen name and wait for luck: one seat is drawn for every ${n.lotPer} residents.`, does: "Votes in the Assembly like every deputy." },
    mayor: { title: "Mayor", how: (n) => `Live in a district with at least ${n.mayorAt} residents and win its election.`, does: "Speaks for the district and gives an opinion on new districts and borders." },
    council: { title: "Councillor", how: (n) => `The last step. Serve at least ${n.councilOfficeDays} days as Mayor, elected deputy or Director, then stand. The Assembly elects eight Councillors; a seat needs at least ${n.councilVotes} votes, never unopposed.`, does: "Has the last vote on laws and budgets." },
    director: { title: "Director", how: () => "Somebody proposes you for a post. The Assembly and then the Council vote.", does: "Pays out the budget, completes buildings, publishes notices." },
  },
  term: (d) => `${d} days`,
  salary: (v) => `${v} TIDE a day`,
  electionsNow: "Elections now",
  noElections: "No election is open right now.",
  standUntil: (d) => `Stand until ${d}`,
  voteUntil: (d) => `Vote until ${d}`,
  candidates: (n) => (n === 0 ? "No candidates yet" : n === 1 ? "1 candidate" : `${n} candidates`),
  stand: "Stand as a candidate",
  vote: "Vote",
  steps: (n) => [
    { title: "Write it", text: "Choose what to change: a tax, a rule, a budget, a new district." },
    { title: "Gather signatures", text: `${n.signatures} citizens sign within ${n.signatureDays} days. Holders of an office skip this step.` },
    { title: "The Assembly votes", text: `${n.votingDays} days. More yes than no is enough for most laws.` },
    { title: "The Council votes", text: `${n.votingDays} days. It needs ${n.councilNeed} yes votes now.` },
    { title: "It works", text: "Taxes and other numbers change by themselves, money moves, permits are issued." },
  ],
  stepsNote: "New districts, borders, the Strategic Plan and the Constitution need more: Mayors, a larger majority or a vote of all citizens.",
  propose: "Propose a law",
  filters: { all: "All", vote: "Voted", founder: "Founder", ended: "Ended" },
  byVote: "Voted by the citizens",
  byFounder: "Decision of the Founder",
  replaced: "Ended",
  emptyLaws: "Nothing here yet. The first law could be yours.",
  seeVote: "See the vote",
  readMore: "Read",
  decisions: {
    first_field: { title: "A reward for the first field", text: "Every resident who plants a first field receives 200 TIDE from the Reserve, once." },
    farm_growth: { title: "Farms that grow", text: "A field next to other fields of the same farm gives a larger harvest. Farmers may grow rare crops and get harvest orders every day." },
    farm_rest: { title: "Farms work without workers", text: "A farm without workers still brings in most of its harvest, so a newcomer can live from the land." },
    storm_goal: { title: "Storms count those who are here", text: "The goal of a storm depends on the residents who come back to the game, not on everyone who ever signed up." },
    council_votes: { title: "No law without the Council", text: "A law voted by the citizens takes effect only when the Council has voted for it as well. Silence is not consent." },
    council_ladder: { title: "The Council is the last step", text: "A citizen may stand for an elected seat of the Council of First Light only after serving in office as a Mayor, an elected deputy or a Director. Nobody takes a Council seat unopposed or without votes. Service accounts of the game do not stand for office." },
    founder_veto: { title: "The veto of the Founder", text: "Only the Founder may veto a proposal or an amendment while it is open. A veto always has a reason, and everyone can read it. There is no veto on elections." },
  },
  now: "now",
  income30: "Income, 30 days",
  spent30: "Spending, 30 days",
  budgetNote: "A budget law moves money from the Treasury to a purpose. The Director of Treasury pays it out, and everyone sees each payment.",
  allPayments: "Public journal",
  growthSteps: {
    live: { title: "Residents", text: "Choose a home district and invite friends there. Residents give it a Mayor and a seat." },
    work: { title: "Work", text: "Farms and companies give jobs. Homes bring the people who fill them." },
    build: { title: "Buildings", text: "Houses, towers and roads raise the level of a district: Town, City, Metropolis." },
    together: { title: "Together", text: "City projects, storms and guilds move the whole world forward." },
  },
  closest: "Closest to their own government",
  toMayor: (n) => (n === 1 ? "1 resident to a Mayor" : `${n} residents to a Mayor`),
  toSeat: (n) => (n === 1 ? "1 resident to an Assembly seat" : `${n} residents to an Assembly seat`),
  hasAll: "Elects a Mayor and a deputy",
  founderLaw: "Decision of the Founder",
  founderLawHelp: "Takes effect as written and appears in the statute book under your name. It does not change numbers of the game by itself.",
  founderLawDone: "The decision is in the statute book",
  findNumber: "Find a number",
};

const ALL: Partial<Record<Language, CodexStrings>> = { en, fr, it, de, id, vi, zh, ar, bg, es, pt, ja, ko, th, tr };
export const codexStrings = (language: Language): CodexStrings => ALL[language] ?? en;
