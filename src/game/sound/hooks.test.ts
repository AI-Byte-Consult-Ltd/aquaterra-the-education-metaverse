import { describe, expect, it } from "vitest";
import { ACTION_CUES, sceneFor } from "./hooks";

describe("sound hooks", () => {
  it("reads stay silent, changes make a sound", () => {
    for (const read of ["map", "me", "land", "wallet", "market", "fields", "status", "today", "career", "tech", "network", "where"]) {
      expect(ACTION_CUES[read]).toBeUndefined();
    }
    expect(ACTION_CUES.buy).toBe("purchase");
    expect(ACTION_CUES.build).toBe("build");
    expect(ACTION_CUES.harvest).toBe("harvest");
    expect(ACTION_CUES.go).toBe("travel");
  });
  it("music in the game, the sea on the map, silence on the website", () => {
    expect(sceneFor("/")).toBe("site");
    expect(sceneFor("/login")).toBe("site");
    expect(sceneFor("/world")).toBe("world");
    expect(sceneFor("/start")).toBe("world");
    expect(sceneFor("/farm")).toBe("game");
  });
});
