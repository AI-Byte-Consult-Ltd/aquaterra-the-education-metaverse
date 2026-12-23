import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchListings, type AgencyView, type Listing } from "./api";
import type { PlotSale } from "./sign";

/** Plots that residents sell now, for the map: by plot id, refreshed every two minutes. */
export function useSales(session: string | null) {
  const [view, setView] = useState<AgencyView | null>(null);
  const refresh = useCallback(async () => {
    const r = await fetchListings(session, "plot");
    if (r.ok) setView(r.data);
  }, [session]);
  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => void refresh(), 120_000);
    return () => window.clearInterval(id);
  }, [refresh]);
  const listings = useMemo(() => new Map<number, Listing>((view?.listings ?? []).filter((l) => l.kind === "plot").map((l) => [Number(l.ref), l])), [view]);
  const signs = useMemo(() => new Map<number, PlotSale>([...listings].map(([id, l]) => [id, { price: l.price, mine: l.mine }])), [listings]);
  return { listings, signs, laws: view?.laws ?? null, free: view?.free ?? null, refresh };
}
