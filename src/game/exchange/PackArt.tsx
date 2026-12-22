import { useEffect, useRef } from "react";
import { drawThing, thingUnit } from "@/game/home/sprites";

/** The things of the Winter Pack, drawn as they stand on a plot. */
const PackArt = ({ items = ["frostfir", "garlandarch"], className = "" }: { items?: string[]; className?: string }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const key = items.join();
  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const w = el.clientWidth;
    const h = el.clientHeight;
    el.width = w * dpr;
    el.height = h * dpr;
    const list = key.split(",");
    // the tallest piece is 34 units high
    const zoom = Math.min((h - 6) / 36, w / (list.length * 28)) / thingUnit(1);
    const paint = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      list.forEach((k, i) => {
        ctx.save();
        ctx.translate((w * (i + 0.5)) / list.length, h - 4);
        ctx.scale(zoom, zoom);
        drawThing(ctx, k, 0, 0, 1, performance.now(), { hue: 200 });
        ctx.restore();
      });
    };
    paint();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(paint, 500);
    return () => window.clearInterval(id);
  }, [key]);
  return <canvas ref={ref} aria-hidden className={className} />;
};

export default PackArt;
