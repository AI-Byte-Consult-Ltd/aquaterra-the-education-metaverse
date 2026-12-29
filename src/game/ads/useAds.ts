import { useEffect, useState } from "react";
import { videosSupported } from "@/native/ads";
import { fetchAds, type Ads } from "./api";

/** What videos can do for me now. Null on the website, on iOS and while videos are switched off. `fresh` reloads it, null: not yet. */
export function useAds(session: string | null, fresh: unknown): Ads | null {
  const [ads, setAds] = useState<Ads | null>(null);
  useEffect(() => {
    if (!videosSupported || !session || !fresh) return setAds(null);
    let stop = false;
    void fetchAds(session).then((r) => !stop && setAds(r.ok ? r.ads : null));
    return () => {
      stop = true;
    };
  }, [session, fresh]);
  return ads && (ads.enabled || ads.saved > 0) ? ads : null;
}
