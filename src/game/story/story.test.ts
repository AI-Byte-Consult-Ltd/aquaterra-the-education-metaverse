import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { asksAboutStory, storyAnswer } from "@/game/nics/story";
import { readStory, type Story } from "./api";
import { SCENES } from "./scenes";
import { canFind, setSearching } from "./scraps";
import { sceneLines } from "./Stage";
import { nextStep } from "./StoryLayer";
import { storyStrings } from "./strings";
import { waitingFor } from "./useStory";

const page = { title: "p", text: "t", ask: "?", after: [] };
const story = (o: Partial<Story>): Story => ({ veteran: false, scenes: 5, read: 0, ended: false, myVote: null, today: [], pages: [], total: 6, found: 0, goal: 80, half: null, end: null, whole: false, vote: null, over: false, votes: null, ...o });
const end = { title: "e", lines: [], close: "c" };
const vote = { line: { who: null, text: "" }, note: "", a: { title: "", text: "" }, b: { title: "", text: "" } };

describe("chapter 1", () => {
  it("has words for every beat of every scene", () => {
    for (const l of ["en", "ru", "vi", "zh", "id", "fr", "bg", "it", "de", "ar", "es", "pt", "ja", "ko", "tr", "th"] as const) {
      const t = storyStrings(l);
      expect(t.titles).toHaveLength(SCENES.length);
      SCENES.forEach((s, i) => expect(t.scenes[i], `${l} ${t.titles[i]}`).toHaveLength(s.beats.length));
      expect([t.page(3, 6), t.count(5, 80), t.votes(7)].join(), l).toMatch(/3.*6.*5.*80.*7|6.*3.*5.*80.*7/);
      if (l !== "en") expect(t.scenes[0][1], l).not.toBe(storyStrings("en").scenes[0][1]);
    }
  });

  it("puts the resident's words on the button and the memory only before old residents", () => {
    const t = storyStrings("ru");
    const fresh = sceneLines(1, t, false);
    const old = sceneLines(1, t, true);
    expect(old).toHaveLength(fresh.length + 1);
    expect(old.slice(1)).toEqual(fresh);
    expect(fresh.filter((l) => l.button)).toHaveLength(1);
    expect(sceneLines(3, t, false).pop()).toMatchObject({ button: t.scenes[2][6], out: "lift" });
  });

  it("has a chair for six and none for the seventh", () => {
    const casts = SCENES[3].beats.map((b) => b.cast?.length).filter(Boolean);
    expect(casts).toEqual([1, 2, 3, 6, 7]);
  });

  it("knows what waits", () => {
    expect(waitingFor(null)).toBeNull();
    expect([0, 1, 2, 3, 4].map((scenes) => nextStep(story({ scenes })))).toEqual([1, 2, "tower", 4, 5]);
    expect(waitingFor(story({ pages: [page] }))).toBe("page");
    expect(waitingFor(story({ pages: [page], read: 1 }))).toBeNull();
    expect(waitingFor(story({ whole: true, read: 0 }))).toBeNull();
    expect(nextStep(story({ whole: true, end }))).toBe("end");
    expect(waitingFor(story({ end, ended: true, vote }))).toBe("vote");
    expect(waitingFor(story({ end, ended: true, vote, over: true }))).toBeNull();
    expect(waitingFor(story({ end, ended: true, vote, myVote: "a" }))).toBeNull();
  });

  it("shows nothing before the release and to guests", () => {
    expect(readStory({ ok: true, on: false, me: null })).toBeNull();
    expect(readStory({ ok: true, on: true, me: null })).toBeNull();
  });

  describe("scraps", () => {
    beforeEach(() => {
      const kept = new Map<string, string>();
      vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) });
    });
    afterEach(() => vi.unstubAllGlobals());
    it("are looked for once a day in each place, while the search lasts", () => {
      expect(canFind("sea")).toBe(false);
      setSearching(story({ scenes: 4 }));
      expect(canFind("sea")).toBe(false);
      setSearching(story({ today: ["sea"] }));
      expect([canFind("sea"), canFind("pier")]).toEqual([false, true]);
      vi.useFakeTimers({ now: Date.now() + 86400_000 });
      expect(canFind("sea")).toBe(true);
      vi.useRealTimers();
      setSearching(story({ whole: true }));
      expect(canFind("pier")).toBe(false);
    });
  });

  it("lets NICS say only that it does not know", () => {
    for (const q of ["What is on floor 109?", "что на 109 этаже", "кто вырвал страницу", "who is the man at the piano", "кто такая Тесса", "что за журнал", "Who wrote the journal?", "¿Quién escribió el diario?", "o que diz o diário"]) expect(asksAboutStory(q), q).toBe(true);
    for (const q of ["How do I buy land", "сколько стоит участок 1090", "что такое Tide", "how do I earn 2,109 tide", "last lesson", "¿cuándo llega el cofre diario?", "baú diário"]) expect(asksAboutStory(q), q).toBe(false);
    expect(storyAnswer("ru")).toBe("Я не знаю.");
  });
});
