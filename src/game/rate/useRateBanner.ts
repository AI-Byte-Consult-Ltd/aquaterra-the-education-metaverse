/** Opens the rating banner after a good moment, once the map is free again and any other banner is long closed. */
import { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { AFTER_BANNER, GOOD_MOMENT, momentUsed, momentWaiting, rateDue } from "./when";

const PAUSE = 3000;

export function useRateBanner(mapFree: boolean, otherBanner: boolean) {
  const [open, setOpen] = useState(false);
  const [moment, setMoment] = useState(momentWaiting); // a harvest on another page counts too
  const lastBanner = useRef(0);

  useEffect(() => {
    if (Capacitor.getPlatform() !== "android") return;
    const on = () => setMoment(true);
    window.addEventListener(GOOD_MOMENT, on);
    return () => window.removeEventListener(GOOD_MOMENT, on);
  }, []);

  useEffect(() => {
    if (!otherBanner) return;
    return () => {
      lastBanner.current = Date.now();
    };
  }, [otherBanner]);

  useEffect(() => {
    if (!moment || !mapFree || otherBanner || open) return;
    let timer = 0;
    const wait = (ms: number) => {
      timer = window.setTimeout(() => {
        // a window outside the map (shop, bell, menu) is open: come back a little later
        if (document.querySelector("[role=dialog],[role=menu]")) return wait(PAUSE);
        momentUsed();
        setMoment(false);
        if (rateDue()) setOpen(true);
      }, ms);
    };
    wait(Math.max(PAUSE, lastBanner.current + AFTER_BANNER - Date.now()));
    return () => window.clearTimeout(timer);
  }, [moment, mapFree, otherBanner, open]);

  return { open, close: () => setOpen(false) };
}
