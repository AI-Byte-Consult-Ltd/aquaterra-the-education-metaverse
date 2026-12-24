import { useCallback, useEffect, useRef, useState } from "react";
import type { WorldRenderer } from "@/game/world/renderer";
import type { World } from "@/game/world/generator";
import { tileAt } from "@/game/world/tiles";
import { fetchIslands, type Islands, type IslandWork } from "./api";
import { applyIslands } from "./world";

/** Tiles at work, and whether the work is paid in full. */
export const workTiles = (world: World, works: IslandWork[]) =>
  new Map(works.flatMap((w) => w.cells.map(([x, y]) => [tileAt(world.size, x, y), w.status === "building"] as const)));

/** Islands of residents: put on the world when they change, and drawn. `gen` counts the changes of the land itself. */
export function useIslands(world: World, renderer: { current: WorldRenderer | null }) {
  const [islands, setIslands] = useState<Islands | null>(null);
  const [gen, setGen] = useState(0);
  const last = useRef("[]");
  const works = useRef<IslandWork[]>([]);
  const reload = useCallback(async () => {
    const r = await fetchIslands();
    if (!r.ok) return;
    const key = JSON.stringify(r.data.lots);
    if (key !== last.current) {
      last.current = key;
      const tiles = applyIslands(world, r.data.lots, (kind) => r.data.rules.kinds.find((k) => k.kind === kind)?.value ?? 0);
      renderer.current?.refreshLand(tiles);
      setGen((g) => g + 1);
    }
    works.current = r.data.works;
    renderer.current?.setLandWorks(workTiles(world, r.data.works));
    setIslands(r.data);
  }, [world, renderer]);
  useEffect(() => {
    void reload();
    const id = window.setInterval(() => void reload(), 60_000);
    return () => window.clearInterval(id);
  }, [reload]);
  return { islands, gen, reload, works };
}
