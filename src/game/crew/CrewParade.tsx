import { useEffect, useRef } from "react";
import { drawWorker } from "@/game/orders/outfits";
import { drawFir } from "@/game/winter/draw";

/** The people of this resident on their way to work, in the clothes of their trades. Faster while they are being sent. */
export default function CrewParade({ kinds, count, fast, className = "" }: { kinds: string[]; count: number; fast: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const speed = useRef(1);
  speed.current = fast ? 3.5 : 1;
  const list = kinds.join();
  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const trades = list ? list.split(",") : ["farm"];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = 0;
    let way = 0;
    const paint = (t: number) => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (w && h) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
          el.width = Math.round(w * dpr);
          el.height = Math.round(h * dpr);
        }
        way += Math.min(60, t - last) * 0.022 * speed.current;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, "#5cc8f2");
        sky.addColorStop(0.62, "#d8f3fb");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#fff3b0";
        ctx.beginPath();
        ctx.arc(w * 0.82, h * 0.26, h * 0.12, 0, Math.PI * 2);
        ctx.fill();
        for (const [y, a, c] of [[0.6, 0.09, "#8fd0a0"], [0.7, 0.06, "#6cbf6a"]] as const) {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(0, h);
          for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, h * (y + a * Math.sin(x / 70 + y * 20)));
          ctx.lineTo(w, h);
          ctx.fill();
        }
        for (let x = 24; x < w; x += 92) drawFir(ctx, x, h * 0.76, h * 0.26, { seed: x });
        ctx.fillStyle = "#e3bd7c";
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        ctx.fillStyle = "#c99a55";
        ctx.fillRect(0, h * 0.78, w, 2);
        const n = Math.min(count, Math.ceil(w / 34));
        const gap = Math.max(34, (w + 40) / Math.max(1, n));
        for (let i = 0; i < n; i++) {
          const x = ((((way + i * gap) % (gap * n)) + gap * n) % (gap * n)) - 20;
          drawWorker(ctx, x, h * 0.94 - (i % 2) * h * 0.06, h / 34, trades[i % trades.length], Math.sin(way / 3.2 + i * 1.7), i);
        }
      }
      last = t;
      if (!still) raf = requestAnimationFrame(paint);
    };
    raf = requestAnimationFrame(paint);
    const o = new ResizeObserver(() => still && paint(last));
    o.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      o.disconnect();
    };
  }, [list, count]);
  return <canvas ref={ref} aria-hidden className={className} />;
}
