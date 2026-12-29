import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { languages } from "@/i18n/translations";
import { videosSupported } from "@/native/ads";
import { shortTime } from "./api";
import { adStrings } from "./strings";

describe("videos for a reward", () => {
  it("are off on the website", () => expect(videosSupported).toBe(false));
  it("say the reward before the tap, in every language", () => {
    for (const { code } of languages) {
      const t = adStrings(code);
      for (const s of [t.field("6 h"), t.build("6 h"), t.use("6 h"), t.done("6 h")]) expect(s).toContain("6 h");
      expect(t.left(2, 3)).toMatch(/2.*3/);
      if (code !== "en") for (const k of ["saved", "late", "closed", "none", "consent", "limit", "network", "privacy"] as const) expect(t[k]).not.toBe(adStrings("en")[k]);
      expect(shortTime(90, code)).not.toBe("");
    }
    expect(shortTime(360, "en")).toBe("6 hr");
    expect(shortTime(90, "en")).toBe("1 hr 30 min");
  });
  it("never give Tide or goods", () => {
    const sql = readFileSync("server/ads/ads.sql", "utf8");
    expect(sql).not.toMatch(/aquaterra_(pay|transfer|reward_pay|farm_barn|wallets)\b|units\s*=/);
  });
});
