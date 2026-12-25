import { describe, expect, it } from "vitest";
import { openTag, putTag, splitTags } from "./mention";

describe("calling a resident", () => {
  it("finds the word being written", () => {
    expect(openTag("hello @vo")).toBe("vo");
    expect(openTag("@Алекс")).toBe("Алекс");
    expect(openTag("mail a@b")).toBeNull();
    expect(openTag("hello @voyager ")).toBeNull();
  });
  it("puts the handle in and splits a message", () => {
    expect(putTag("hello @vo", "voyager")).toBe("hello @voyager ");
    expect(splitTags("hi @voyager, look")).toEqual(["hi ", "@voyager", ", look"]);
  });
});
