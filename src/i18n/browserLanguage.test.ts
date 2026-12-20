import { describe, expect, it } from "vitest";
import { browserLanguage } from "./translations";

describe("browserLanguage", () => {
  it("picks the first offered language from the browser list", () => {
    expect(browserLanguage(["vi-VN", "en-US"])).toBe("vi");
    expect(browserLanguage(["zh-TW"])).toBe("zh");
    expect(browserLanguage(["id-ID"])).toBe("id");
    expect(browserLanguage(["ko-KR", "id"])).toBe("id");
  });
  it("falls back to English for languages we do not offer, hidden ones included", () => {
    expect(browserLanguage(["ko-KR"])).toBe("en");
    expect(browserLanguage(["ru-RU"])).toBe("en");
    expect(browserLanguage(undefined)).toBe("en");
  });
});
