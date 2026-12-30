import { useEffect, useRef } from "react";
import { picture } from "./pictures";
import { paintSticker } from "./sticker";

/** A thing of the world as a sticker (keys in pictures.ts). Painted when it comes near the screen. */
export default function Sticker({ of, className = "" }: { of: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let seen = false;
    let size = "";
    const paint = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!seen || !w || !h || size === `${w}x${h}`) return;
      size = `${w}x${h}`;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const p = picture(of);
      paintSticker(ctx, of, p.draw, w, h, dpr, p.reach);
    };
    const look = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      seen = true;
      look.disconnect();
      paint();
    }, { rootMargin: "300px" });
    look.observe(el);
    const o = new ResizeObserver(paint);
    o.observe(el);
    return () => {
      look.disconnect();
      o.disconnect();
    };
  }, [of]);
  return <canvas ref={ref} aria-hidden className={className} />;
}
