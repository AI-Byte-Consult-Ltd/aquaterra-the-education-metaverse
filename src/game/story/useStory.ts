/** The chapter as the server tells it: loaded with the map, refreshed every five minutes and after every step. */
import { useCallback, useEffect, useState } from "react";
import type { Language } from "@/i18n/translations";
import { fetchStory, type Story, type StoryResult } from "./api";
import { FOUND, setSearching } from "./scraps";

const EVERY = 300_000;

export function useStory(session: string | null, language: Language) {
  const [story, setStory] = useState<Story | null>(null);
  const take = useCallback((r: StoryResult) => {
    if (r.ok) {
      setStory(r.story);
      setSearching(r.story);
    }
    return r;
  }, []);
  useEffect(() => {
    if (!session) return setStory(null);
    let stop = false;
    const load = () =>
      void fetchStory(session, language).then((r) => {
        if (!stop) take(r);
      });
    load();
    const id = window.setInterval(load, EVERY);
    const found = (e: Event) => take((e as CustomEvent<StoryResult>).detail);
    window.addEventListener(FOUND, found);
    return () => {
      stop = true;
      window.clearInterval(id);
      window.removeEventListener(FOUND, found);
    };
  }, [session, language, take]);
  return { story, take };
}

/** What waits for the resident: a scene, the last scene, the vote or an unread page. */
export type Waiting = "scene" | "end" | "vote" | "page";
export function waitingFor(story: Story | null): Waiting | null {
  if (!story) return null;
  if (story.scenes < 5) return "scene";
  if (story.end && !story.ended) return "end";
  if (story.vote && !story.myVote && !story.over) return "vote";
  return story.read < story.pages.length ? "page" : null;
}
