import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./lib/storeBuild";
import { installSound } from "./game/sound/hooks";
import { hideSplash, initNative, isNativeApp } from "./native/native";

/** Starts the game once the texts of the language are there (main.tsx). */
export const start = () => {
  // Native app (Capacitor): start route, offline play, reminders, back button, links. No-op on the website.
  void initNative();
  installSound();
  // The world splash never stays longer than this, whatever page opened first.
  if (isNativeApp) setTimeout(hideSplash, 5000);

  createRoot(document.getElementById("root")!).render(<App />);

  // Installable app (Microsoft Store, "Install app" in Edge/Chrome): see public/sw.js.
  // The native app carries its files inside, so it needs no service worker.
  if (import.meta.env.PROD && !isNativeApp && "serviceWorker" in navigator) {
    const register = () => void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register);
  }
};
