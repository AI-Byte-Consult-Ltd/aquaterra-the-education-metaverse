import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextVote, putOff, type IdeaVote, type Votes } from "./votes";
import { voteRegistry } from "./voteStrings";

const now = Date.UTC(2026, 11, 23);
const DAY = 86400_000;
const vote = (x: Partial<IdeaVote> = {}): IdeaVote => ({
  id: 1, category: "other" as IdeaVote["category"], status: "open", title: "t", body: "b", author: null,
  endsAt: now / 1000 + 5 * 86400, closed: false, passed: null, myVote: null, yes: null, no: null, ...x,
});
const votes = (open: IdeaVote[], results: IdeaVote[] = [], signedIn = true): Votes => ({ signedIn, open, results });
const done = vote({ id: 2, closed: true, passed: true, yes: 3, no: 1 });

describe("the vote window on the map", () => {
  beforeEach(() => {
    const kept = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
  });

  it("shows an open vote until I have voted", () => {
    expect(nextVote(votes([vote()]), now)?.id).toBe(1);
    expect(nextVote(votes([vote({ myVote: "for" })]), now)).toBeNull();
    expect(nextVote(votes([vote({ endsAt: now / 1000 - 1 })]), now)).toBeNull();
  });

  it("stays away from guests", () => {
    expect(nextVote(votes([vote()], [done], false), now)).toBeNull();
  });

  it("comes back a day after later", () => {
    putOff(vote(), now);
    expect(nextVote(votes([vote()]), now + DAY / 2)).toBeNull();
    expect(nextVote(votes([vote()]), now + DAY + 1)?.id).toBe(1);
  });

  it("shows a result once, and not when nobody voted", () => {
    expect(nextVote(votes([], [done]), now)?.id).toBe(2);
    putOff(done, now);
    expect(nextVote(votes([], [done]), now + 3 * DAY)).toBeNull();
    expect(nextVote(votes([], [vote({ id: 3, closed: true, passed: false, yes: 0, no: 0 })]), now)).toBeNull();
  });

  it("shows a veto that came after the result was read", () => {
    putOff(done, now);
    const vetoed = { ...done, passed: false, vetoed: true, note: "Too costly" };
    expect(nextVote(votes([], [vetoed]), now)?.vetoed).toBe(true);
    putOff(vetoed, now);
    expect(nextVote(votes([], [vetoed]), now)).toBeNull();
  });

  it("speaks all fifteen languages", () => {
    const en = Object.keys(voteRegistry.en!).sort();
    expect(Object.keys(voteRegistry)).toHaveLength(15);
    for (const t of Object.values(voteRegistry)) expect(Object.keys(t!).sort()).toEqual(en);
  });
});
