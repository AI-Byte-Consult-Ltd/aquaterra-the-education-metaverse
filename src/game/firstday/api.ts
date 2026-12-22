/*
 * The first minutes of a new resident: one step at a time, worked out by the server from the real tables
 * (server/firstday/firstday.sql, same webhook as farms). Every step itself is a usual action at the usual price.
 */
import { useCallback, useEffect, useState } from "react";
import { FARM_ENDPOINT } from "@/game/farm/api";

export type FirstStage = "plot" | "plant" | "grow" | "harvest" | "sell" | "again" | "done";
export interface FirstDay {
  stage: FirstStage;
  /** The second daily chest will hold a firefly tree; gotGift: it did, today. */
  gift: boolean;
  /** First steps bonuses paid by this very call. */
  paid?: number;
  gotGift?: boolean;
  plot?: { id: number; address: string; district: string; tiles: number; price: number } | null;
  plant?: { plotId: number; address: string; crop: string; seed: number; hours: number; minutes: number | null; bonus: number | null };
  field?: { plotId: number; crop: string; seconds: number };
  sale?: { crop: string; units: number; tide: number };
}

const DONE: FirstDay = { stage: "done", gift: false };

export async function fetchFirstDay(session: string, skip: number[] = []): Promise<FirstDay | null> {
  try {
    const res = await fetch(FARM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ action: "firstday", session, ...(skip.length ? { plots: skip.slice(-10).join(",") } : {}) }),
    });
    const data = (await res.json().catch(() => null)) as (FirstDay & { ok?: boolean }) | null;
    return data?.ok && data.stage ? data : null;
  } catch {
    return null;
  }
}

/** Other cards that open by themselves wait while this is true. */
let busy = false;
export const firstDayBusy = () => busy || new URLSearchParams(window.location.search).get("welcome") === "1";

/** Null while it loads. An older server or no connection: done, the game goes on as before. */
export function useFirstDay(session: string | null) {
  const [data, setData] = useState<FirstDay | null>(null);
  const reload = useCallback(
    async (skip?: number[]) => {
      if (!session) return;
      const r = await fetchFirstDay(session, skip);
      setData((old) => r ?? old ?? DONE);
    },
    [session],
  );
  useEffect(() => {
    setData(session ? null : DONE);
    void reload();
  }, [session, reload]);
  const on = !!data && data.stage !== "done";
  useEffect(() => {
    busy = on;
    return () => {
      busy = false;
    };
  }, [on]);
  return { data, on, reload };
}
