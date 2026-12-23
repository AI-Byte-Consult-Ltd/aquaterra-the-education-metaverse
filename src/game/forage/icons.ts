import { drawFind, type Find } from "./sprites";

const cache = new Map<Find, string>();

/** A find as a picture for cards and lists, drawn once. */
export function findIcon(kind: Find): string {
  let url = cache.get(kind);
  if (!url) {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const ctx = c.getContext("2d");
    if (!ctx) return "";
    drawFind(ctx, kind, 46, 76, 5.4);
    url = c.toDataURL();
    cache.set(kind, url);
  }
  return url;
}
