import type { Language } from "@/i18n/translations";
import type { SocialError } from "./api";

const n = (v: number) => Math.round(v).toLocaleString("en");
const ago = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return s < 60 ? "now" : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : `${Math.floor(s / 86400)}d`;
};

const en = {
  n,
  ago,
  title: "City Square",
  short: "City Square",
  intro:
    "Meet your neighbours. Talk in the city chat or your district's room, visit plots and sign their guestbooks, and like the places you love.",
  tabs: { chat: "Chat", visit: "Visit & sign", mine: "My guestbook" } as Record<string, string>,
  city: "Whole city",
  district: (d: string) => d,
  placeholder: "Say something nice…",
  send: "Send",
  noMessages: "No messages yet. Start the conversation.",
  report: "Report",
  reported: "Reported",
  remove: "Delete",
  chatRules: (max: number) => `Plain text, up to ${max} characters, no links. Three reports hide a message.`,
  visitIntro: (tide: number, per: number) =>
    `Visit plots in your district and sign their guestbooks: the owner gets ${n(tide)} TIDE from the Reserve for every signature. Up to ${per} signatures a day.`,
  signsToday: (k: number, max: number) => `${k}/${max} signed today`,
  notePh: "Leave a note",
  sign: "Sign",
  signed: "Signed today",
  likes: (k: number) => `${n(k)}`,
  visits: (k: number) => `${n(k)} visits`,
  owner: (o: string) => `by ${o}`,
  popular: "Most liked plots",
  noPopular: "No likes yet.",
  nothingToVisit: "No neighbours' plots to visit here yet.",
  mineIntro: (v: number, l: number) => `${n(v)} visitors · ${n(l)} likes on your plots`,
  noGuests: "Nobody has signed your guestbooks yet.",
  myPlots: "Your plots",
  signIn: "Sign in to join in",
  toast: { signed: "Signed. The owner will see it.", liked: "Liked", unliked: "Like removed", reported: "Thanks, reported." },
  errors: {
    session: "Please sign in again.",
    not_found: "Not found.",
    own: "That is your own plot.",
    limit: "No more signatures today.",
    link: "Links are not allowed.",
    empty: "Write something first.",
    slow: "Slow down a little.",
    signed: "You already signed it today.",
    treasury_empty: "The Reserve is empty right now.",
    action: "That did not work.",
    network: "No connection to the city. Please try again.",
  } as Record<SocialError, string>,
};

export type SocialStrings = typeof en;
/** English only for now (decision 2026-11-22). Add a language by registering another object. */
const registry: Partial<Record<Language, SocialStrings>> = { en };
export const socialStrings = (lang: Language): SocialStrings => registry[lang] ?? en;
