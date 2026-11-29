import { useEffect, useRef } from "react";
import type { Plot } from "@/game/world/generator";
import { cottageDesign, cottagePalette, drawCottage } from "@/game/world/cottages";
import { eraCottage, eraTowerLook, type Era } from "@/game/world/eras";

/** Accent colours of each era, for cards and chips. */
type Tone = { from: string; to: string; text: string; ring: string };
const TONES: Record<number, Tone> = {
  6: { from: "#57534e", to: "#1c1917", text: "text-stone-200", ring: "border-stone-400/50" },
  7: { from: "#7f1d1d", to: "#1c1917", text: "text-rose-200", ring: "border-rose-300/50" },
  1: { from: "#7c2d12", to: "#292524", text: "text-orange-200", ring: "border-orange-400/50" },
  2: { from: "#854d0e", to: "#1c1917", text: "text-amber-200", ring: "border-amber-300/50" },
  3: { from: "#0e7490", to: "#082f49", text: "text-cyan-200", ring: "border-cyan-300/50" },
  4: { from: "#475569", to: "#0f172a", text: "text-slate-100", ring: "border-slate-300/50" },
  5: { from: "#5b21b6", to: "#020617", text: "text-violet-200", ring: "border-violet-300/50" },
};
/** Eras beyond the ones with their own colours get a deep-future tone. */
const FUTURE: Tone = { from: "#0f766e", to: "#030712", text: "text-teal-100", ring: "border-teal-300/50" };
export const eraTone = (e: number): Tone => TONES[e] ?? FUTURE;

/** Three homes of an era on little islands of land, day or night. */
export function EraHomes({ era, night = false, seed = 7 }: { era: Era; night?: boolean; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const W = 240, H = 96, dpr = 2;
    c.width = W * dpr;
    c.height = H * dpr;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const day = night ? 0.2 : 1;
    [0, 1, 2].forEach((k) => {
      const plot = { id: seed * 13 + k } as Plot;
      const cot = eraCottage(plot, cottageDesign(plot, "temperate", k), era, k);
      ctx.save();
      ctx.translate(40 + k * 80, 66);
      ctx.scale(2, 2);
      ctx.fillStyle = era === 3 ? "rgba(60,170,200,0.5)" : night ? "rgba(40,70,60,0.8)" : "rgba(90,150,90,0.6)";
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(16, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-16, 0);
      ctx.closePath();
      ctx.fill();
      drawCottage(ctx, 0, 0, cot, cottagePalette(cot, day), 32, 16, 0);
      ctx.restore();
    });
  }, [era, night, seed]);
  return <canvas ref={ref} className="block h-24 w-full max-w-[240px]" style={{ height: 96 }} aria-hidden />;
}

/** A row of the era's skyscraper silhouettes in their glass and frame colours. */
export function EraTowers({ era, seed = 7 }: { era: Era; seed?: number }) {
  return (
    <div className="flex h-24 items-end gap-1.5" aria-hidden>
      {[0, 1, 2].map((k) => {
        const l = eraTowerLook({ id: seed * 13 + k } as Plot, era, k);
        const h = [78, 96, 64][k];
        return (
          <div key={k} className="relative w-6 rounded-t-sm" style={{ height: h, background: `linear-gradient(180deg, rgb(${l.glass.join(",")}), rgb(${l.frame.map((v) => Math.round(v * 0.6)).join(",")}))` }}>
            <div className="absolute inset-x-1 top-1 bottom-1 opacity-40" style={{ backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.5) 0 1px, transparent 1px 5px)` }} />
            <div className="absolute -top-3 left-1/2 h-3 w-0.5 -translate-x-1/2" style={{ background: `rgb(${l.frame.join(",")})` }} />
          </div>
        );
      })}
    </div>
  );
}
