/**
 * What I own, from the garage, sea and decor offices, kept fresh while the map is open:
 * loaded at once, every minute, and after every action (refresh).
 */
import { useCallback, useEffect, useState } from "react";
import { fetchGarage, type Garage } from "@/game/garage/api";
import { fetchSea, type Sea } from "@/game/sea/api";
import { fetchDecor, type Decor } from "@/game/decor/api";
import { fetchNft, type Nft } from "@/game/nft/api";
import { isPlayBuild } from "@/lib/storeBuild";

export interface HomeData {
  garage: Garage | null;
  sea: Sea | null;
  decor: Decor | null;
  /** Crypto.com NFTs: the public map and mine (server/nft). */
  nft: Nft | null;
  /** Server clock minus this device's clock, seconds. */
  skew: number;
}

export function useHome(session: string | null) {
  const [data, setData] = useState<HomeData>({ garage: null, sea: null, decor: null, nft: null, skew: 0 });
  const refresh = useCallback(async () => {
    const [g, s, d, n] = await Promise.all([fetchGarage(session), fetchSea(session), fetchDecor(session), isPlayBuild ? Promise.resolve(null) : fetchNft(session)]);
    setData((old) => {
      const garage = g.ok ? g.data : old.garage;
      const sea = s.ok ? s.data : old.sea;
      const decor = d.ok ? d.data : old.decor;
      const nft = n?.ok ? n.data : old.nft;
      const now = garage?.now ?? sea?.now ?? decor?.now;
      return { garage, sea, decor, nft, skew: now ? now - Date.now() / 1000 : old.skew };
    });
  }, [session]);
  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => void refresh(), 60_000);
    const vis = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [refresh]);
  return { ...data, refresh };
}
