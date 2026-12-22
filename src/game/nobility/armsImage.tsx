import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Arms, type Rank } from "./Arms";
import type { Look } from "./api";

const cache = new Map<string, Promise<HTMLImageElement | null>>();

/** The same drawing as <Arms>, as a picture for the world's canvas. */
export function armsImage(rank: Rank, look: Pick<Look, "tradition" | "arms">): Promise<HTMLImageElement | null> {
  const key = JSON.stringify([rank, look.tradition, look.arms]);
  let p = cache.get(key);
  if (!p) {
    p = new Promise((resolve) => {
      // outside the current render: flushSync cannot draw from inside an effect
      setTimeout(() => {
        const box = document.createElement("div");
        const root = createRoot(box);
        flushSync(() => root.render(<Arms arms={look.arms} rank={rank} tradition={look.tradition} />));
        const svg = box.querySelector("svg");
        if (svg) {
          svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          svg.setAttribute("width", "168");
          svg.setAttribute("height", "236");
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.outerHTML)}`;
        } else resolve(null);
        root.unmount();
      }, 0);
    });
    cache.set(key, p);
  }
  return p;
}
