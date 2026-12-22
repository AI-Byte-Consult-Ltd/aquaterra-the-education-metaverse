import { useEffect, useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { fetchTitles, type Look, type Noble } from "./api";
import type { Rank } from "./Arms";
import { armsImage } from "./armsImage";
import { rankName, titleStrings } from "./strings";
import { ownTitle } from "./titles";

/** The title as it is worn: the tradition's own name, or the translated European one. */
export function useTitleOf() {
  const t = titleStrings(useLanguage().language);
  return (rank: Rank, look: Pick<Look, "tradition" | "form">) => ownTitle(look.tradition, rank)?.name ?? rankName(t, rank, look.form);
}

let roll: { session: string | null; list: Promise<Noble[]> } | null = null;
/** Everyone with a title, asked once per visit. Empty while loading or without a connection. */
export function useNobles(session: string | null = null): Noble[] {
  const [list, setList] = useState<Noble[]>([]);
  useEffect(() => {
    let live = true;
    if (roll?.session !== session || !roll) {
      roll = { session, list: fetchTitles(session).then((r) => {
        if (!r.ok) roll = null;
        return r.ok ? r.data.nobles : [];
      }) };
    }
    void roll.list.then((x) => live && setList(x));
    return () => {
      live = false;
    };
  }, [session]);
  return list;
}
export const forgetNobles = () => {
  roll = null;
};

/** The resident's own title, for their profile. */
export const useMyTitle = (session: string | null): Noble | null => useNobles(session).find((x) => x.mine) ?? null;

/** Title and arms as the world draws them over a name. */
export interface MapTitle { title: string; arms: HTMLImageElement | null }
/** By @handle for the others, and mine. */
export function useMapTitles(session: string | null): { byHandle: Map<string, MapTitle>; mine: MapTitle | null } {
  const nobles = useNobles(session);
  const titleOf = useTitleOf();
  const [out, setOut] = useState<{ byHandle: Map<string, MapTitle>; mine: MapTitle | null }>({ byHandle: new Map(), mine: null });
  const { language } = useLanguage();
  useEffect(() => {
    if (nobles.length === 0) return;
    let live = true;
    void Promise.all(nobles.map(async (x) => ({ x, t: { title: titleOf(x.rank, x), arms: await armsImage(x.rank, x) } }))).then((all) => {
      if (live) setOut({ byHandle: new Map(all.filter(({ x }) => x.handle).map(({ x, t }) => [x.handle!, t])), mine: all.find(({ x }) => x.mine)?.t ?? null });
    });
    return () => {
      live = false;
    };
    // titleOf changes only with the language
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nobles, language]);
  return out;
}
