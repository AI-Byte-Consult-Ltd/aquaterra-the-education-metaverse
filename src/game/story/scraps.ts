/**
 * Scraps of paper turn up in what residents do anyway: a find from the sea, the bench of a pier, a hello to a neighbour.
 * One a day from each place; the server decides. Costs nothing and gives nothing but the search of the whole city.
 */
import { toast } from "sonner";
import type { Language } from "@/i18n/translations";
import { findScrap, type Place, type Story } from "./api";
import { storyStrings } from "./strings";

export const FOUND = "aquaterra-story";
const KEY = "aquaterra-scraps";
const today = () => new Date().toISOString().slice(0, 10);

/** Remembered on the device, so that pages without the map (Sea, Social) know whether there is anything to look for. */
export function setSearching(story: Story | null) {
  try {
    if (story && story.scenes >= 5 && !story.whole) localStorage.setItem(KEY, JSON.stringify({ day: today(), done: story.today }));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: no scraps on other pages */
  }
}

export function canFind(place: Place): boolean {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as { day: string; done: Place[] } | null;
    return !!s && (s.day !== today() || !s.done.includes(place));
  } catch {
    return false;
  }
}

export async function lookForScrap(session: string | null, language: Language, place: Place) {
  if (!session || !canFind(place)) return;
  const r = await findScrap(session, language, place);
  if (!r.ok) return;
  setSearching(r.story);
  window.dispatchEvent(new CustomEvent(FOUND, { detail: r }));
  if (r.got) toast(storyStrings(language).scrap, { icon: "📜", duration: 4000 });
}
