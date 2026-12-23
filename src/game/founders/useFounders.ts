import { useEffect, useState } from "react";
import { fetchFounders, type FoundersAnswer } from "@/game/exchange/api";

let roll: { session: string | null; at: number; answer: Promise<FoundersAnswer | null> } | null = null;
export const forgetFounders = () => {
  roll = null;
};

/** Everyone with a founder set, the names on the steles and my own set. Asked at most once in five minutes; null while loading. */
export function useFounders(session: string | null): FoundersAnswer | null {
  const [data, setData] = useState<FoundersAnswer | null>(null);
  useEffect(() => {
    let live = true;
    if (!roll || roll.session !== session || Date.now() - roll.at > 300_000) {
      const answer = fetchFounders(session).then((r) => {
        if (!r.ok) roll = null;
        return r.ok ? r.data : null;
      });
      roll = { session, at: Date.now(), answer };
    }
    void roll.answer.then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, [session]);
  return data;
}

/** The set of a resident by @handle: 0 when there is none. */
export const tierOf = (d: FoundersAnswer | null, handle: string | null | undefined) => (handle && d?.people?.find((p) => p.handle === handle)?.tier) || 0;
