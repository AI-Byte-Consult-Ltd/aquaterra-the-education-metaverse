/** The chapter as the server tells it: loaded with the map, refreshed every two minutes and after every step. */
import { useCallback, useEffect, useState } from "react";
import { fetchStory, type Story, type StoryResult } from "./api";

const EVERY = 120_000;

export function useStory(session: string | null) {
  const [story, setStory] = useState<Story | null>(null);
  const take = useCallback((r: StoryResult) => {
    if (r.ok) setStory(r.story);
    return r;
  }, []);
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const r = await fetchStory(session);
      if (!stop) take(r);
    };
    void load();
    const id = window.setInterval(load, EVERY);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [session, take]);
  return { story, take };
}

/** The scene that waits for the resident at the end of the pier, if any. */
export type SceneKind = "count" | "talk" | "end";
export function waitingScene(story: Story | null): SceneKind | null {
  const me = story?.me;
  if (!me) return null;
  if (!me.started) return "count";
  if (me.open) return "talk";
  return me.talks === 7 && story!.tower.litAt && !me.ended ? "end" : null;
}

/** The night of the whole city after the lighthouse is lit. */
export const longNight = (story: Story | null) => {
  const t = story?.tower;
  const now = Date.now() / 1000 + (story?.skew ?? 0);
  return !!t?.litAt && !!t.nightUntil && now >= t.litAt && now < t.nightUntil;
};
