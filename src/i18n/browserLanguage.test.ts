import { describe, expect, it } from "vitest";
import { browserLanguage, pathLanguage } from "./translations";

describe("browserLanguage", () => {
  it("picks the first offered language from the browser list", () => {
    expect(browserLanguage(["vi-VN", "en-US"])).toBe("vi");
    expect(browserLanguage(["zh-TW"])).toBe("zh");
    expect(browserLanguage(["id-ID"])).toBe("id");
    expect(browserLanguage(["th-TH"])).toBe("th");
    expect(browserLanguage(["tr-TR", "en"])).toBe("tr");
    expect(browserLanguage(["pl-PL", "id"])).toBe("id");
  });
  it("falls back to English for languages we do not offer, hidden ones included", () => {
    expect(browserLanguage(["pl-PL"])).toBe("en");
    expect(browserLanguage(["ru-RU"])).toBe("en");
    expect(browserLanguage(undefined)).toBe("en");
  });
});

describe("pathLanguage", () => {
  it("reads the language of a landing page", () => {
    expect(pathLanguage("/vi")).toBe("vi");
    expect(pathLanguage("/zh/")).toBe("zh");
    expect(pathLanguage("/tr")).toBe("tr");
    expect(pathLanguage("/th/")).toBe("th");
  });
  it("ignores game pages, unknown codes and hidden languages", () => {
    expect(pathLanguage("/")).toBeNull();
    expect(pathLanguage("/farm")).toBeNull();
    expect(pathLanguage("/pl")).toBeNull();
    expect(pathLanguage("/ru")).toBeNull();
  });
});
