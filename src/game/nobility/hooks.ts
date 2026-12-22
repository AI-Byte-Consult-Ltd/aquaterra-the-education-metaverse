import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { fetchTitles, type Look, type Noble } from "./api";
import type { Rank } from "./Arms";
import { rankName, titleStrings } from "./strings";
import { ownTitle } from "./titles";

/** The title as it is worn: the tradition's own name, or the translated European one. */
export function useTitleOf() {
  const t = titleStrings(useLanguage().language);
  return (rank: Rank, look: Pick<Look, "tradition" | "form">) => ownTitle(look.tradition, rank)?.name ?? rankName(t, rank, look.form);
}

let roll: Promise<Map<string, Noble>> | null = null;
/** Titled residents by @handle, asked once per visit. Empty while loading or without a connection. */
export function useNobles(): Map<string, Noble> {
  const [map, setMap] = useState<Map<string, Noble>>(new Map());
  useEffect(() => {
    let live = true;
    roll ??= fetchTitles().then((r) => {
      if (!r.ok) roll = null;
      return new Map(r.ok ? r.data.nobles.filter((x) => x.handle).map((x) => [x.handle!, x]) : []);
    });
    void roll.then((m) => live && setMap(m));
    return () => {
      live = false;
    };
  }, []);
  return map;
}
export const forgetNobles = () => {
  roll = null;
};

/** The resident's own title, for their profile. */
export function useMyTitle(session: string | null): Noble | null {
  const [mine, setMine] = useState<Noble | null>(null);
  useEffect(() => {
    let live = true;
    if (session) void fetchTitles(session).then((r) => live && setMine(r.ok ? r.data.nobles.find((x) => x.mine) ?? null : null));
    return () => {
      live = false;
    };
  }, [session]);
  return mine;
}
