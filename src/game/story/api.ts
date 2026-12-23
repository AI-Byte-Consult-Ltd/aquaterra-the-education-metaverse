/*
 * "The Seven Lighthouses", chapter 1. Backend: n8n "[68 PUBLIC] AquaTerra Build" hands the actions story* to
 * aquaterra_story_api() (server/story/story.sql). The server knows which talk is open, counts the lights and keeps the
 * facts of the Guest Book; until the chapter is released it answers {on: false} and the game shows nothing of it.
 */
import { BUILD_ENDPOINT } from "@/game/build/api";

/** The First Light Tower: how many lights the city has sent, and since when it burns (epoch seconds). */
export interface TowerLight { signals: number; goal: number; litAt: number | null; nightUntil: number | null; names: string[] }

export interface MyStory {
  /** Counted the lanterns: the Guest is in the book. */
  started: boolean;
  /** Talks behind me, 0 to 7. */
  talks: number;
  /** The talk that is open now; null until tomorrow, or after the last one. */
  open: number | null;
  showName: boolean;
  /** Saw the second boat. */
  ended: boolean;
  /** Sent today's light. */
  signalled: boolean;
  book: { number: number; name: string; district: string | null; lantern: boolean };
  greetings: { id: number; name: string }[];
}

export interface Story { tower: TowerLight; me: MyStory | null; /** Server clock minus mine, seconds. */ skew: number }
export type StoryError = "session" | "not_yet" | "neighbour" | "tomorrow" | "network";
const KNOWN = new Set(["session", "not_yet", "neighbour", "tomorrow"]);
export type StoryResult = { ok: true; story: Story | null } | { ok: false; error: StoryError };

const call = async (body: Record<string, unknown>): Promise<StoryResult> => {
  try {
    const res = await fetch(BUILD_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const d = (await res.json().catch(() => null)) as { ok?: boolean; on?: boolean; error?: string; now: number; tower: TowerLight; me: MyStory | null } | null;
    if (!d?.ok) return { ok: false, error: KNOWN.has(d?.error ?? "") ? (d!.error as StoryError) : "network" };
    return { ok: true, story: d.on ? { tower: d.tower, me: d.me, skew: d.now - Date.now() / 1000 } : null };
  } catch {
    return { ok: false, error: "network" };
  }
};

export const fetchStory = (session: string | null) => call({ action: "story", ...(session ? { session } : {}) });
export const countLanterns = (session: string) => call({ action: "story_count", session });
export const finishTalk = (session: string, day: number) => call({ action: "story_talk", session, value: day });
/** One light a day: to the whole city, or to the resident of a lit home. */
export const sendLight = (session: string, plotId?: number) => call({ action: "story_signal", session, ...(plotId === undefined ? {} : { plotId }) });
export const showMyName = (session: string, show: boolean) => call({ action: "story_name", session, key: show ? "show" : "hide" });
export const seeSecondBoat = (session: string) => call({ action: "story_end", session });
