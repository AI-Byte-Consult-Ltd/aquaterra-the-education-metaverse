import { describe, expect, it, vi } from "vitest";

/** The real Capacitor code over a stand-in Android bridge, set up before anything is imported. */
vi.hoisted(() => {
  const g = globalThis as Record<string, unknown>;
  g.androidBridge = {};
  g.window ??= globalThis;
  g.Capacitor = {
    PluginHeaders: [{ name: "PushNotifications", methods: [{ name: "checkPermissions", rtype: "promise" }] }],
    nativePromise: async () => ({ receive: "prompt" }),
  };
});

describe("notifications in the Android app", () => {
  it("the phone answers whether they are on", async () => {
    const { nativePushState } = await import("./push");
    const answer = await Promise.race([nativePushState(), new Promise((r) => setTimeout(() => r("no answer"), 1000))]);
    expect(answer).toBe("ask");
  });
});
