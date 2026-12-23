/*
 * The story of AquaTerra, chapter 1. Backend: n8n "[68 PUBLIC] AquaTerra Build" hands the actions story* to
 * aquaterra_story_api() (server/story/story.sql). The first five scenes are texts of the game. Everything that opens
 * later (pages, notes, the last scene, the vote) comes from the server on its day and is NOT in this public code: do not
 * write it here, in tests or in comments. Until the release the server answers {on: false} and the game shows nothing.
 */
import { BUILD_ENDPOINT } from "@/game/build/api";

export const HEROES = ["marisol", "amara", "tessa", "lin", "nils", "ari", "samir"] as const;
export type Hero = (typeof HEROES)[number];
export type Speaker = Hero | "nics" | "piano";

export interface Line {
  /** null: nobody speaks, the resident sees it. */
  who: Speaker | null;
  text: string;
  /** Written on a paper over the picture. */
  paper?: string[];
  /** Where the picture looks, 0 = left edge, 100 = right edge. */
  look?: number;
  /** From this line on the second picture is seen. */
  second?: boolean;
  fx?: Fx;
}
export type Fx = "silence" | "note" | "lift";
export interface Page { title: string; text: string; ask: string; after: Line[] }
export interface LastScene { title: string; lines: Line[]; close: string; src?: string; src2?: string }
export interface StoryVote { line: Line; note: string; a: { title: string; text: string }; b: { title: string; text: string } }
export type Place = "sea" | "pier" | "visit";

export interface Story {
  /** Lived here before the chapter began. */
  veteran: boolean;
  /** Scenes seen, 0 to 5; the journal opens after the fifth. */
  scenes: number;
  read: number;
  ended: boolean;
  myVote: "a" | "b" | null;
  /** Places that already gave me a scrap today. */
  today: Place[];
  pages: Page[];
  total: number;
  found: number;
  goal: number;
  half: string | null;
  end: LastScene | null;
  vote: StoryVote | null;
  /** The city has found every scrap; the last scene still waits for my seventh day. */
  whole: boolean;
  /** The vote of the city is over: only the result is left. */
  over: boolean;
  /** Known once I have voted or the vote is over. */
  votes: { a: number; b: number } | null;
}
interface Answer {
  ok?: boolean; on?: boolean; error?: string; got?: boolean;
  me: { veteran: boolean; scenes: number; read: number; ended: boolean; vote: "a" | "b" | null; today: Place[] } | null;
  pages?: Page[] | null; total?: number; found?: number; goal?: number; whole?: boolean; over?: boolean; half?: { text: string } | null; end?: LastScene | null; vote?: StoryVote | null; votes?: { a: number; b: number };
}
export type StoryError = "session" | "not_yet" | "network";
export type StoryResult = { ok: true; story: Story | null; got: boolean } | { ok: false; error: StoryError };

export const readStory = (d: Answer): Story | null =>
  d.on && d.me
    ? {
        veteran: d.me.veteran, scenes: d.me.scenes, read: d.me.read, ended: d.me.ended, myVote: d.me.vote, today: d.me.today ?? [],
        pages: (d.pages ?? []).filter(Boolean), total: d.total ?? 0, found: d.found ?? 0, goal: d.goal ?? 0,
        half: d.half?.text ?? null, end: d.end ?? null, vote: d.vote ?? null, votes: d.votes ?? null, whole: !!d.whole, over: !!d.over,
      }
    : null;

const call = async (body: Record<string, unknown>): Promise<StoryResult> => {
  try {
    const res = await fetch(BUILD_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const d = (await res.json().catch(() => null)) as Answer | null;
    if (!d?.ok) return { ok: false, error: d?.error === "session" || d?.error === "not_yet" ? d.error : "network" };
    return { ok: true, story: readStory(d), got: !!d.got };
  } catch {
    return { ok: false, error: "network" };
  }
};

export const fetchStory = (session: string, lang: string) => call({ action: "story", session, lang });
/** n = 0: opened the first scene, my day 1 begins; 1 to 5: seen or skipped. */
export const seenScene = (session: string, lang: string, n: number) => call({ action: "story_scene", session, lang, value: n });
export const readPage = (session: string, lang: string, n: number) => call({ action: "story_read", session, lang, value: n });
export const findScrap = (session: string, lang: string, place: Place) => call({ action: "story_find", session, lang, key: place });
export const seenEnd = (session: string, lang: string) => call({ action: "story_end", session, lang });
export const castVote = (session: string, lang: string, key: "a" | "b") => call({ action: "story_vote", session, lang, key });
