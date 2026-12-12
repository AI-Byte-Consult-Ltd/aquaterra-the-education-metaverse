import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./lib/storeBuild";
import { installSound } from "./game/sound/hooks";

installSound();

createRoot(document.getElementById("root")!).render(<App />);

// Installable app (Microsoft Store, "Install app" in Edge/Chrome): see public/sw.js.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  });
}
