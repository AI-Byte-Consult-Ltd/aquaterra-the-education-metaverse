import { tileAt } from "@/game/world/tiles";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Plot, World } from "@/game/world/generator";
import { hasHouse, type Built } from "@/game/world/buildings";
import { fetchForage, gatherFind, type Forage, type ForageError } from "./api";
import { placeFinds } from "./place";
import type { Find } from "./sprites";

export interface MapFind { slot: number; kind: Find; x: number; y: number }

/** The finds of today for the map: around the home, or around the place where a resident without land stands. */
export function useForest(session: string | null, world: World, home: Plot | null, here: { x: number; y: number } | null, built: Map<number, Built>) {
  const [data, setData] = useState<Forage | null>(null);
  useEffect(() => {
    setData(null);
    if (!session) return;
    let stop = false;
    const load = () => void fetchForage(session).then((r) => !stop && r.ok && setData(r.data));
    load();
    // the finds of a new day appear when the world is looked at again
    const back = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", back);
    return () => {
      stop = true;
      document.removeEventListener("visibilitychange", back);
    };
  }, [session]);

  const x = home?.anchor.x ?? (here ? Math.round(here.x) : null);
  const y = home?.anchor.y ?? (here ? Math.round(here.y) : null);
  const day = data?.day;
  const spots = useMemo(() => {
    if (!day || x === null || y === null) return [];
    return placeFinds(world, x, y, day, 6, (id, tile) => {
      const plot = world.plots[id];
      const kind = built.get(id)?.kind;
      // a house stands on one tile, a tower or works take the whole plot
      return kind && kind !== "empty" && kind !== "cottage" ? true : tile === tileAt(world.size, plot.anchor.x, plot.anchor.y) && (hasHouse(plot) || kind === "cottage");
    });
  }, [world, day, x, y, built]);
  const finds = useMemo<MapFind[]>(() => (data?.finds ?? []).filter((f) => !f.taken && spots[f.slot]).map((f) => ({ slot: f.slot, kind: f.kind, ...spots[f.slot] })), [data, spots]);

  const gather = useCallback(async (slot: number): Promise<ForageError | null> => {
    if (!session) return "session";
    const mark = (taken: boolean) => setData((d) => d && { ...d, finds: d.finds.map((f) => (f.slot === slot ? { ...f, taken } : f)) });
    mark(true);
    const r = await gatherFind(session, slot);
    if (r.ok === false) {
      if (r.error !== "taken") mark(false);
      return r.error;
    }
    setData(r.data);
    return null;
  }, [session]);

  return { data, finds, spots, gather };
}
