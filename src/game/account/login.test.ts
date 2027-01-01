import { beforeEach, describe, expect, it, vi } from "vitest";
import { visibleLanguages } from "@/i18n/translations";
import { codeEmail, TEXT } from "../../../server/account/code_email.js";
import { neverOpened } from "./google";
import { googleRedirectUrl, takeGoogleReturn } from "./googleRedirect";
import { isInAppBrowser, openOutsideUrl, ownBrowserPage } from "./inApp";
import { loginStrings } from "./loginStrings";
import { clearPendingCode, readPendingCode, savePendingCode } from "./pendingCode";

const ANDROID = "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36";
const THREADS_ANDROID = "Mozilla/5.0 (Linux; Android 14; SM-A546E Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/142.0.0.0 Mobile Safari/537.36 Barcelona 400.0.0.0 Android";
const THREADS_IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22F76 Barcelona 400.0.0.0 (iPhone15,2; iOS 18_5)";
const SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";

const store = new Map<string, string>();
const storage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};
vi.stubGlobal("localStorage", storage);
vi.stubGlobal("sessionStorage", storage);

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

describe("Google in the same tab", () => {
  it("takes over when the window failed at once, whatever the browser says, but not when the player closed it", () => {
    expect(neverOpened(new Error("Failed to open popup"), 5000, false)).toBe(true);
    expect(neverOpened(new Error("The operation is insecure."), 40, false)).toBe(true);
    expect(neverOpened(new Error("Popup closed"), 1000, false)).toBe(false);
    expect(neverOpened(new Error("no credential"), 40, true)).toBe(false);
  });

  const ask = () => new URL(googleRedirectUrl("client", "https://aquaterra.aibyteconsult.com", "/world?plot=5")!).searchParams;
  const jwt = (nonce: string) => `h.${btoa(JSON.stringify({ nonce }))}.s`;
  it("takes the answer to its own question, once", () => {
    const q = ask();
    expect(q.get("redirect_uri")).toBe("https://aquaterra.aibyteconsult.com/login");
    const token = jwt(q.get("nonce")!);
    const hash = `#state=${q.get("state")}&id_token=${token}`;
    expect(takeGoogleReturn(hash)).toEqual({ token, next: "/world?plot=5" });
    expect(takeGoogleReturn(hash)).toEqual({ token: null, next: null });
  });
  it("refuses a token made for someone else and ignores other addresses", () => {
    const q = ask();
    expect(takeGoogleReturn(`#state=${q.get("state")}&id_token=${jwt("other")}`)?.token).toBeNull();
    ask();
    expect(takeGoogleReturn(`#state=aqother&id_token=${jwt("x")}`)?.token).toBeNull();
    expect(takeGoogleReturn("#state=popup&id_token=x")).toBeNull();
    expect(takeGoogleReturn("")).toBeNull();
  });
});
