import { describe, expect, it } from "vitest";
import { asksAboutGuest, guestAnswer } from "@/game/nics/guest";
import type { MyStory, Story } from "./api";
import { myLight, signLight } from "./draw";
import { storyStrings } from "./strings";
import { longNight, waitingScene } from "./useStory";

const me = (o: Partial<MyStory>): MyStory => ({ started: true, talks: 0, open: null, showName: false, ended: false, signalled: false, book: { number: 1, name: "A", district: null, lantern: false }, greetings: [], ...o });
const story = (m: MyStory | null, litAt: number | null = null): Story => ({ me: m, skew: 0, tower: { signals: 0, goal: 150, litAt, nightUntil: litAt && litAt + 86400, names: [] } });

describe("chapter 1", () => {
  it("knows which scene waits at the pier", () => {
    expect(waitingScene(null)).toBeNull();
    expect(waitingScene(story(null))).toBeNull();
    expect(waitingScene(story(me({ started: false })))).toBe("count");
    expect(waitingScene(story(me({ open: 3, talks: 2 })))).toBe("talk");
    expect(waitingScene(story(me({ talks: 3 })))).toBeNull();
    expect(waitingScene(story(me({ talks: 7 })))).toBeNull();
    expect(waitingScene(story(me({ talks: 7 }), 1))).toBe("end");
    expect(waitingScene(story(me({ talks: 7, ended: true }), 1))).toBeNull();
  });

  it("keeps the city in the dark for one day after the light", () => {
    const now = Date.now() / 1000;
    expect(longNight(story(null))).toBe(false);
    expect(longNight(story(null, now - 60))).toBe(true);
    expect(longNight(story(null, now - 86460))).toBe(false);
  });

  it("gives a light without flashes", () => {
    // no more than a slow change between two frames, and never three flashes in one second
    for (let t = 0; t < 9000; t += 16) expect(Math.abs(signLight(t + 16) - signLight(t))).toBeLessThan(0.12);
    expect(myLight(1200, false)).toBeCloseTo(1);
    expect(myLight(2500, false)).toBe(0);
    expect(myLight(20000, true)).toBe(0);
  });

  it("has seven talks with something to say in each", () => {
    const { talks } = storyStrings("ru");
    expect(talks).toHaveLength(7);
    for (const [i, t] of talks.entries()) {
      expect(t.before.length && t.after.length).toBeTruthy();
      expect(t.answers).toHaveLength(i === 4 ? 0 : 2);
    }
  });

  it("lets NICS say only that it does not know the Guest", () => {
    for (const q of ["Who is the Guest?", "кто такой Гость?", "чей второй камень", "Кой е гостът?", "who is the man in the boat", "Chi è l'ospite?"]) expect(asksAboutGuest(q), q).toBe(true);
    for (const q of ["how do I sign a guestbook", "How do I buy land", "гостиница где", "what is a stone quarry", "как заработать"]) expect(asksAboutGuest(q), q).toBe(false);
    expect(guestAnswer("ru")).toBe("Я не знаю.");
  });
});
