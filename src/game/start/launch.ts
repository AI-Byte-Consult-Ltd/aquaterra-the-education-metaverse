import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";

const KEY = "aq_start_seen";

/** The start screen was shown in this app window: later visits to /world go straight in. */
export const markStartSeen = () => {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    /* private mode */
  }
};

const seen = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return true;
  }
};

/**
 * When the game is opened as an app (Microsoft Store package, installed PWA), its first screen is
 * the full-screen start screen, not the website or the bare map. The Store package's start URL
 * (/world?src=msstore) is baked into the package, so we redirect here instead of changing it.
 */
export const LaunchGate = () => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (seen()) return;
    const src = new URLSearchParams(search).get("src");
    const standalone = typeof window !== "undefined" && window.matchMedia?.("(display-mode: standalone)").matches;
    const asApp = src === "msstore" || src === "play" || src === "pwa" || standalone || Capacitor.isNativePlatform();
    if (asApp && (pathname === "/" || pathname === "/world")) navigate(`/start${src ? `?src=${src}` : ""}`, { replace: true });
    // only on the first route of the window
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
};
