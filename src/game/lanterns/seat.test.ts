import { describe, expect, it, vi } from "vitest";
import { isSeated, onSeat, setSeated } from "./seat";

describe("the bench", () => {
  it("tells once when someone sits down and stands up", () => {
    const f = vi.fn();
    const stop = onSeat(f);
    setSeated(true);
    setSeated(true);
    expect(isSeated()).toBe(true);
    setSeated(false);
    expect(f.mock.calls).toEqual([[true], [false]]);
    stop();
    setSeated(true);
    setSeated(false);
    expect(f).toHaveBeenCalledTimes(2);
  });
});
