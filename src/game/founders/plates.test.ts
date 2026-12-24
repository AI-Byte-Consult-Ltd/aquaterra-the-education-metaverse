import { describe, expect, it } from "vitest";
import { plateRows } from "./post";
import { plateNames } from "./steles";

describe("the signposts at the steles", () => {
  it("shows the newest names and counts the rest", () => {
    expect(plateRows([])).toEqual([]);
    expect(plateRows(["a", "b", "c"])).toEqual(["a", "b", "c"]);
    expect(plateRows(["a", "b", "c", "d"])).toEqual(["c", "d", "+2"]);
    expect(plateRows(["a"], 1)).toEqual(["a"]);
    expect(plateRows(["a", "b", "c"], 1)).toEqual(["c  +2"]);
  });

  it("puts each name where it was bought, the number only on the obelisk", () => {
    const people = [{ name: "Ana", handle: "ana", tier: 2, n: 1 }, { name: "Bo", handle: "bo", tier: 1, n: null }];
    const friends = [{ name: "Cy", handle: "cy" }];
    expect(plateNames("arch", people, friends)).toEqual(["Cy"]);
    expect(plateNames("egypt", people, friends)).toEqual(["#1 Ana"]);
    expect(plateNames("rome", people, friends)).toEqual(["Ana", "Bo"]);
    expect(plateNames("washington", people, friends)).toEqual([]);
  });
});
