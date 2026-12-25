import { useEffect, useRef } from "react";
import type { Plot } from "@/game/world/generator";
import { cottageDesign, cottagePalette, drawCottage } from "@/game/world/cottages";
import { ERA_BASE, eraCottage, eraOf } from "@/game/world/eras";
import { drawWorker, TOOL_COLORS } from "@/game/orders/outfits";
import { EraTowers } from "./EraArt";

/** Draws once at double resolution. */
function useDrawing(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, key: string) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = w * 2;
    c.height = h * 2;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, w, h);
    draw(ctx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ref;
}

/** A home as it stands on its plot: its design, dressed in its era, grown to its level. */
export function HomePicture({ plotId, design, level, tower, w = 132, h = 112, className = "" }: { plotId: number; design: number; level: number; tower?: boolean; w?: number; h?: number; className?: string }) {
  const ref = useDrawing(w, h, (ctx) => {
    const plot = { id: plotId } as Plot;
    const era = eraOf(design);
    const base = cottageDesign(plot, "temperate", era ? design % ERA_BASE : design);
    const c = { ...(era ? eraCottage(plot, base, era, design % ERA_BASE) : base), level };
    // Tall homes step back until their roof is inside the frame.
    for (let s = w / 36; ; s *= 0.88) {
      ctx.save();
      ctx.clearRect(0, 0, w, h);
      ctx.translate(w / 2, h - 9.5 * s);
      ctx.scale(s, s);
      ctx.fillStyle = "#6fae62";
      ctx.beginPath();
      for (const [x, y] of [[0, -8.6], [17.2, 0], [0, 8.6], [-17.2, 0]]) ctx.lineTo(x, y);
      ctx.fill();
      drawCottage(ctx, 0, 0, c, cottagePalette(c, 1), 32, 16, 0);
      ctx.restore();
      if (s < w / 90 || !ctx.getImageData(0, 0, w * 2, 6).data.some((v) => v > 0)) break;
    }
  }, `${plotId}:${design}:${level}:${w}:${h}`);
  if (tower) return <div className={`flex items-end justify-center ${className}`} style={{ width: w, height: h }}><div className="origin-bottom" style={{ transform: `scale(${(h - 6) / 108})` }}><EraTowers era={eraOf(design) || 2} seed={plotId} /></div></div>;
  return <canvas ref={ref} style={{ width: w, height: h, maxWidth: "100%", objectFit: "contain" }} className={className} aria-hidden />;
}

/** A worker in the clothes of a trade, with the tools and marks of a grade. */
export function WorkerPicture({ kind, look, size = 84 }: { kind: string; look: number; size?: number }) {
  const ref = useDrawing(size, size, (ctx) => drawWorker(ctx, size * 0.44, size * 0.93, size / 19, kind, 0.4, look, look), `${kind}:${look}:${size}`);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden />;
}

/** The tools of one step laid out: an axe, a pick and a wrench in the metal of their era. */
export function ToolPicture({ step, dim = false, size = 72 }: { step: number; dim?: boolean; size?: number }) {
  const steel = TOOL_COLORS[Math.min(step, 7)];
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={dim ? "opacity-45" : ""} aria-hidden>
      {step >= 4 && <circle cx="24" cy="24" r="21" fill={steel} opacity="0.22" />}
      <g stroke="#17130f" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round">
        <path d="M13 40 L33 11" stroke="#17130f" strokeWidth="4.8" /><path d="M13 40 L33 11" stroke={step >= 6 ? "#dbe4f5" : "#a8703d"} strokeWidth="3" />
        <path d="M28 9 L37 15 Q42 9 38 4 Q33 2 28 9Z" fill={steel} />
        <path d="M35 40 L15 11" stroke="#17130f" strokeWidth="4.8" /><path d="M35 40 L15 11" stroke={step >= 6 ? "#dbe4f5" : "#8a5a31"} strokeWidth="3" />
        <path d="M4 18 Q10 6 25 6 Q15 10 9 20Z" fill={steel} />
        {step >= 3 && <g><circle cx="24" cy="36" r="6.6" fill={steel} /><circle cx="24" cy="36" r="2.5" fill="#17130f" />{[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x="22.6" y="27.4" width="2.8" height="3.4" fill={steel} transform={`rotate(${a} 24 36)`} />)}</g>}
        {step >= 5 && <circle cx="24" cy="36" r="2" fill="#eaffff" stroke="none" />}
      </g>
    </svg>
  );
}
