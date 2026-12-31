import { describe, expect, it } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { eraGives } from "./gives";
import { GIVES_LANGS, givesStrings } from "./givesStrings";
import type { TechTree } from "./api";

const tree = (realm: string, start: number) => ({ realm, eras: [6, 7, 1, 2, 3, 4, 5].map((era, i) => ({ era, pos: i + 1, start: i < start })) }) as unknown as TechTree;

describe("what an era gives", () => {
  it("counts the income from the eras the land began with", () => {
    const main = tree("founding", 4);
    expect([2, 3, 4, 5].map((e) => eraGives(main, e).home)).toEqual([0, 10, 20, 30]);
    expect(eraGives(tree("incognita", 1), 1).home).toBe(20);
    expect(eraGives(main, 4).tools).toBe(24);
    expect(eraGives(main, 3).island).toBe(true);
    expect(eraGives(tree("incognita", 1), 3).island).toBe(false);
  });
  it("speaks every language with its own words", () => {
    expect(GIVES_LANGS.length).toBe(visibleLanguages.length);
    expect(new Set(visibleLanguages.map((l) => givesStrings(l.code).text)).size).toBe(visibleLanguages.length);
  });
});
