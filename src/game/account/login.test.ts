import { beforeEach, describe, expect, it, vi } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { codeEmail, TEXT } from "../../../server/account/code_email.js";
import { isInAppBrowser, openOutsideUrl, ownBrowserPage } from "./inApp";
import { loginStrings } from "./loginStrings";
import { clearPendingCode, readPendingCode, savePendingCode } from "./pendingCode";

const ANDROID = "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36";
const THREADS_ANDROID = "Mozilla/5.0 (Linux; Android 14; SM-A546E Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/142.0.0.0 Mobile Safari/537.36 Barcelona 400.0.0.0 Android";
const THREADS_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22F76 Barcelona 400.0.0.0 (iPhone15,2; iOS 18_5)";
const SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";

const store = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
});

describe("browser inside another app", () => {
  it("knows Threads on both phones and leaves real browsers alone", () => {
    expect([THREADS_ANDROID, THREADS_IOS].map(isInAppBrowser)).toEqual([true, true]);
    expect([ANDROID, SAFARI, DESKTOP].map(isInAppBrowser)).toEqual([false, false, false]);
  });
  it("keeps the next page and the invitation on the way out", () => {
    const page = ownBrowserPage("https://aquaterra.aibyteconsult.com", "/world?plot=5&x=1", "coral");
    const q = new URL(page).searchParams;
    expect([q.get("next"), q.get("ref"), q.get("utm_source")]).toEqual(["/world?plot=5&x=1", "coral", "inapp_browser"]);
    expect(openOutsideUrl(THREADS_ANDROID, page)).toMatch(/^intent:\/\/aquaterra\.aibyteconsult\.com\/login\?.*#Intent;scheme=https;/);
    expect(openOutsideUrl(THREADS_IOS, page)).toBe(`x-safari-${page}`);
  });
});

describe("a code on its way", () => {
  beforeEach(clearPendingCode);
  it("survives a reload for 15 minutes only", () => {
    expect(readPendingCode()).toBeNull();
    savePendingCode(" Ann@Mail.com ", 1000);
    expect(readPendingCode(1000 + 14 * 60000)).toBe("ann@mail.com");
    expect(readPendingCode(1000 + 15 * 60000)).toBeNull();
    expect(readPendingCode(1000)).toBeNull();
  });
});

describe("languages", () => {
  it("covers every offered language on the page and in the email", () => {
    for (const { code } of visibleLanguages) {
      if (code !== "en") expect(loginStrings(code), code).not.toBe(loginStrings("en"));
      expect(Object.keys(TEXT), code).toContain(code);
      expect(codeEmail(code, "123456").subject.startsWith("123456 ")).toBe(true);
    }
    expect(codeEmail("constructor", "123456")).toEqual(codeEmail("en", "123456"));
  });
});
