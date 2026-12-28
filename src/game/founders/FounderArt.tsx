import { useEffect, useRef } from "react";
import { drawStele, STELES, type SteleId } from "./steles";
import { HILLS, isHill, type AnyMonument } from "./hills";
import { drawHill } from "./hillsArt";
import { drawMonument, MONUMENTS } from "./monuments";
import { drawFounderPost, type FounderTier } from "./post";

const isNight = () => {
  const h = new Date().getHours();
  return h < 7 || h >= 19;
};

const useDrawing = (draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, deps: unknown[]) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const paint = () => {
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(ctx, w, h);
    };
    paint();
    const o = new ResizeObserver(paint);
    o.observe(el);
    return () => o.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
};

const sky = (ctx: CanvasRenderingContext2D, w: number, h: number, night: boolean) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, night ? "#0c1430" : "#a9d8f0");
  g.addColorStop(1, night ? "#2a3258" : "#e9f1f2");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  if (!night) return;
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 26; i++) ctx.fillRect((i * 97) % w, (i * 61) % (h * 0.6), 1, 1);
};

/** A stele as it stands on the plaza, by day or by night like outside. */
export function SteleArt({ id, className = "" }: { id: SteleId; className?: string }) {
  const ref = useDrawing((ctx, w, h) => {
    const night = isNight();
    const s = STELES.find((x) => x.id === id)!;
    sky(ctx, w, h, night);
    const z = Math.min((h - 14) / (s.height + 16), w / 52);
    ctx.translate(w / 2, h - 7 - 9 * z);
    ctx.scale(z, z);
    drawStele(ctx, id, 0, 0, night);
  }, [id]);
  return <canvas ref={ref} className={className} aria-hidden />;
}

/** A monument of Expo Park or Expo Hills, by day or by night like outside. */
export function MonumentArt({ id, className = "" }: { id: AnyMonument; className?: string }) {
  const ref = useDrawing((ctx, w, h) => {
    const night = isNight();
    const m = [...MONUMENTS, ...HILLS].find((x) => x.id === id)!;
    sky(ctx, w, h, night);
    const pad = Math.min(14, h * 0.08);
    const z = Math.min((h - 2 * pad) / (m.height + m.half * 0.6), (w - pad) / (m.half * 2.15), h / 70);
    const sea = id === "redgate" || id === "turtle";
    ctx.fillStyle = sea ? (night ? "rgba(30,84,120,0.9)" : "rgba(96,190,212,0.9)") : night ? "rgba(40,70,64,0.9)" : "rgba(126,182,92,0.9)";
    ctx.beginPath();
    ctx.ellipse(w / 2, h - pad - m.half * 0.5 * z, m.half * 1.35 * z, m.half * 0.68 * z, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isHill(id)) drawHill(ctx, id, w / 2, h - pad - m.half * 0.55 * z, night, z);
    else drawMonument(ctx, id, w / 2, h - pad - m.half * 0.55 * z, night, z);
  }, [id]);
  return <canvas ref={ref} className={className} aria-hidden />;
}

/** The plate and the lantern of a set, with the resident's own name on it. */
export function PostArt({ tier, name, className = "" }: { tier: FounderTier; name: string; className?: string }) {
  const ref = useDrawing((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const z = Math.min(h / 28, w / 52);
    ctx.translate(w / 2 - 4 * z, h - 4 * z);
    ctx.scale(z, z);
    drawFounderPost(ctx, 0, 0, { tier, name }, true);
  }, [tier, name]);
  return <canvas ref={ref} className={className} aria-hidden />;
}
