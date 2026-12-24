/*
 * Residents vote on ideas (1.7.5). A Council member puts an idea of the board to the vote, every resident votes
 * once, the majority decides. Rules in server/nics/votes.sql, same webhook as the ideas board.
 */
import { useCallback, useEffect, useState } from "react";
import type { Language } from "@/i18n/translations";
import { NICS_ENDPOINT } from "@/game/nics/api";
import type { IdeaStatus, IdeaTopic } from "./api";

export type Ballot = "for" | "against";
export interface IdeaVote {
  id: number;
  category: IdeaTopic;
  status: IdeaStatus;
  title: string;
  body: string;
  author: string | null;
  /** Epoch seconds. */
  endsAt: number;
  closed: boolean;
  passed: boolean | null;
  /** Stopped by the Founder; note is the reason. */
  vetoed?: boolean;
  note?: string | null;
  myVote: Ballot | null;
  /** Counts are known once I have voted or the vote is over. */
  yes: number | null;
  no: number | null;
}
export interface Votes { signedIn: boolean; open: IdeaVote[]; results: IdeaVote[] }

export type VoteError = "session" | "closed" | "voted" | "voting" | "council" | "founder" | "note" | "not_found" | "network";
const KNOWN = new Set(["session", "closed", "voted", "voting", "council", "founder", "note", "not_found"]);
type Res<T> = { ok: true; data: T; error?: undefined } | { ok: false; error: VoteError };

const call = async <T>(body: Record<string, unknown>): Promise<Res<T>> => {
  try {
    const res = await fetch(NICS_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const d = await res.json().catch(() => null);
    if (d?.ok) return { ok: true, data: d as T };
    return { ok: false, error: KNOWN.has(d?.error) ? (d.error as VoteError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
};

export const fetchVotes = (session: string | null, lang: string) => call<Votes>({ action: "idea_votes", session: session ?? "", lang });
export const castVote = (session: string, id: number, vote: Ballot, lang: string) =>
  call<{ vote: IdeaVote }>({ action: "idea_vote", session, id: String(id), vote, lang });
export const openVote = (session: string, id: number, lang: string) => call<{ vote: IdeaVote }>({ action: "idea_vote_open", session, id: String(id), lang });
export const vetoIdea = (session: string, id: number, note: string) => call<object>({ action: "idea_veto", session, id: String(id), note });

/** The open votes and fresh results; reloads when the language changes. */
export function useVotes(session: string | null, language: Language) {
  const [votes, setVotes] = useState<Votes | null>(null);
  const reload = useCallback(async () => {
    const r = await fetchVotes(session, language);
    // before the server knows about votes there is simply nothing to show
    if (r.ok && Array.isArray(r.data.open)) setVotes(r.data);
  }, [session, language]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const replace = useCallback((v: IdeaVote) => setVotes((s) => (s ? { ...s, open: s.open.map((x) => (x.id === v.id ? v : x)) } : s)), []);
  return { votes, reload, replace };
}

// What this device has already shown: a vote put off until tomorrow, a result read.
const KEY = "aquaterra-idea-votes";
type Seen = Record<string, number>;
const read = (): Seen => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Seen;
  } catch {
    return {};
  }
};
const DAY = 86400_000;
// a veto after the vote is news again, even for those who have read the result
const keyOf = (v: IdeaVote) => `${v.id}${v.vetoed ? "v" : v.closed ? "r" : ""}`;
export const putOff = (v: IdeaVote, now = Date.now()) => {
  try {
    const old = Object.entries(read()).filter(([, at]) => now - at < 60 * DAY);
    localStorage.setItem(KEY, JSON.stringify({ ...Object.fromEntries(old), [keyOf(v)]: now }));
  } catch {
    /* private mode: the window simply comes back next time */
  }
};

/** What the window on the map shows by itself: first a vote I have not answered (again a day after "later"), then a result I have not read. */
export function nextVote(votes: Votes | null, now = Date.now()): IdeaVote | null {
  if (!votes?.signedIn) return null;
  const seen = read();
  return (
    votes.open.find((v) => !v.myVote && v.endsAt * 1000 > now && now - (seen[v.id] ?? 0) > DAY) ??
    votes.results.find((v) => (v.yes ?? 0) + (v.no ?? 0) > 0 && !seen[keyOf(v)]) ??
    null
  );
}
