/*
 * The Star Caravan on the world map: a glowing star gate, a striped merchant tent with lanterns,
 * a camel with saddlebags and Zahir himself in a turban and robe. Drawn on the 2D canvas of the world,
 * around a ground point (px, py) at camera scale s.
 */

const ell = (ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2);
  ctx.fill();
};

function gate(ctx: CanvasRenderingContext2D, x: number, y: number, z: number, time: number) {
  const pulse = 0.75 + 0.25 * Math.sin(time / 420);
  const g = ctx.createRadialGradient(x, y - 26 * z, 2 * z, x, y - 26 * z, 26 * z);
  g.addColorStop(0, `rgba(253,230,138,${0.55 * pulse})`);
  g.addColorStop(0.55, `rgba(167,139,250,${0.35 * pulse})`);
  g.addColorStop(1, "rgba(76,29,149,0)");
  ell(ctx, x, y - 26 * z, 26 * z, 26 * z, g as unknown as string);
  ctx.strokeStyle = `rgba(251,191,36,${0.9 * pulse})`;
  ctx.lineWidth = 2.2 * z;
  ctx.beginPath();
  ctx.ellipse(x, y - 26 * z, 13 * z, 22 * z, 0, 0, Math.PI * 2);
  ctx.stroke();
  // sparks turning round the ring
  for (let i = 0; i < 6; i++) {
    const a = time / 900 + (i * Math.PI) / 3;
    ell(ctx, x + Math.cos(a) * 13 * z, y - 26 * z + Math.sin(a) * 22 * z, 1.3 * z, 1.3 * z, "#fde68a");
  }
}

function tent(ctx: CanvasRenderingContext2D, x: number, y: number, z: number, night: boolean, time: number) {
  // carpet
  ctx.fillStyle = "#7f1d1d";
  ctx.beginPath();
  ctx.moveTo(x - 16 * z, y);
  ctx.lineTo(x, y + 7 * z);
  ctx.lineTo(x + 16 * z, y);
  ctx.lineTo(x, y - 7 * z);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 0.8 * z;
  ctx.stroke();
  // poles
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 1.2 * z;
  ctx.beginPath();
  ctx.moveTo(x - 12 * z, y);
  ctx.lineTo(x - 12 * z, y - 16 * z);
  ctx.moveTo(x + 12 * z, y);
  ctx.lineTo(x + 12 * z, y - 16 * z);
  ctx.stroke();
  // striped canopy, an onion dome on top
  const stripes = ["#b91c1c", "#fbbf24", "#b91c1c", "#fbbf24", "#b91c1c", "#fbbf24"];
  for (let i = 0; i < stripes.length; i++) {
    const a = x - 14 * z + (i * 28 * z) / stripes.length;
    const b = a + (28 * z) / stripes.length;
    ctx.fillStyle = stripes[i];
    ctx.beginPath();
    ctx.moveTo(a, y - 16 * z);
    ctx.lineTo(b, y - 16 * z);
    ctx.lineTo(x + (b - x) * 0.35, y - 26 * z);
    ctx.lineTo(x + (a - x) * 0.35, y - 26 * z);
    ctx.closePath();
    ctx.fill();
    // scalloped edge
    ell(ctx, (a + b) / 2, y - 16 * z, (b - a) / 2, 2 * z, stripes[i]);
  }
  ell(ctx, x, y - 28 * z, 5 * z, 4 * z, "#f59e0b");
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.moveTo(x - 2 * z, y - 31 * z);
  ctx.quadraticCurveTo(x, y - 37 * z, x + 2 * z, y - 31 * z);
  ctx.fill();
  // crescent and star on the finial
  ell(ctx, x, y - 38 * z, 1.6 * z, 1.6 * z, "#fde68a");
  // lanterns swing a little
  for (const side of [-1, 1]) {
    const sw = Math.sin(time / 600 + side) * 1.2 * z;
    const lx = x + side * 12 * z + sw;
    const ly = y - 12 * z;
    if (night) {
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, 9 * z);
      glow.addColorStop(0, "rgba(253,186,116,0.8)");
      glow.addColorStop(1, "rgba(253,186,116,0)");
      ell(ctx, lx, ly, 9 * z, 9 * z, glow as unknown as string);
    }
    ell(ctx, lx, ly, 1.8 * z, 2.6 * z, "#fb923c");
    ctx.fillStyle = "#78350f";
    ctx.fillRect(lx - 1.2 * z, ly - 3.6 * z, 2.4 * z, 0.9 * z);
  }
  // goods under the canopy: jars, a chest, a spice sack
  ell(ctx, x - 6 * z, y - 2.5 * z, 2.4 * z, 3 * z, "#c2410c");
  ell(ctx, x - 6 * z, y - 5.6 * z, 1.2 * z, 0.7 * z, "#7c2d12");
  ctx.fillStyle = "#92400e";
  ctx.fillRect(x - 2.5 * z, y - 5 * z, 6 * z, 4 * z);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(x - 2.5 * z, y - 3.4 * z, 6 * z, 0.8 * z);
  ell(ctx, x + 7 * z, y - 2.5 * z, 2.8 * z, 2.6 * z, "#ca8a04");
  ell(ctx, x + 7 * z, y - 5 * z, 1.6 * z, 0.8 * z, "#dc2626");
}

function camel(ctx: CanvasRenderingContext2D, x: number, y: number, z: number, time: number) {
  const bob = Math.sin(time / 700) * 0.4 * z;
  ell(ctx, x, y, 9 * z, 2.5 * z, "rgba(0,0,0,0.22)");
  ctx.strokeStyle = "#a16207";
  ctx.lineWidth = 1.6 * z;
  ctx.beginPath();
  for (const lx of [-5, -2.5, 3, 5.5]) {
    ctx.moveTo(x + lx * z, y - 8 * z);
    ctx.lineTo(x + lx * z, y);
  }
  ctx.stroke();
  ell(ctx, x, y - 10 * z + bob, 8 * z, 4 * z, "#ca8a04");
  ell(ctx, x - 1 * z, y - 14 * z + bob, 4 * z, 3.2 * z, "#b45309");
  // saddle blanket and bags
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(x - 4 * z, y - 13 * z + bob, 7 * z, 3 * z);
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(x - 4 * z, y - 10.6 * z + bob, 7 * z, 0.7 * z);
  ell(ctx, x - 5.5 * z, y - 9 * z + bob, 2 * z, 2.6 * z, "#9a3412");
  ell(ctx, x + 4.5 * z, y - 9 * z + bob, 2 * z, 2.6 * z, "#9a3412");
  // neck and head
  ctx.strokeStyle = "#ca8a04";
  ctx.lineWidth = 2.6 * z;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 7 * z, y - 11 * z + bob);
  ctx.quadraticCurveTo(x + 11 * z, y - 12 * z + bob, x + 11 * z, y - 18 * z + bob);
  ctx.stroke();
  ctx.lineCap = "butt";
  ell(ctx, x + 12.5 * z, y - 18.5 * z + bob, 2.8 * z, 1.7 * z, "#ca8a04");
  ell(ctx, x + 12.5 * z, y - 19.2 * z + bob, 0.5 * z, 0.5 * z, "#1c1917");
  // tassels
  ell(ctx, x + 9.5 * z, y - 15 * z + bob, 0.9 * z, 0.9 * z, "#dc2626");
}

function merchant(ctx: CanvasRenderingContext2D, x: number, y: number, z: number, time: number) {
  const wave = Math.sin(time / 500);
  ell(ctx, x, y, 4.5 * z, 1.8 * z, "rgba(0,0,0,0.25)");
  // robe, wide at the hem
  const robe = ctx.createLinearGradient(x - 4 * z, 0, x + 4 * z, 0);
  robe.addColorStop(0, "#5b21b6");
  robe.addColorStop(1, "#7c3aed");
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(x - 4.5 * z, y);
  ctx.lineTo(x + 4.5 * z, y);
  ctx.lineTo(x + 2.6 * z, y - 12 * z);
  ctx.lineTo(x - 2.6 * z, y - 12 * z);
  ctx.closePath();
  ctx.fill();
  // golden sash and hem
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(x - 3.2 * z, y - 7.5 * z, 6.4 * z, 1.2 * z);
  ctx.fillRect(x - 4.5 * z, y - 1 * z, 9 * z, 1 * z);
  // the arm raised in greeting
  ctx.strokeStyle = "#6d28d9";
  ctx.lineWidth = 1.8 * z;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 2.4 * z, y - 10.5 * z);
  ctx.lineTo(x + 5.5 * z, y - 14 * z - wave * 1.2 * z);
  ctx.stroke();
  ctx.lineCap = "butt";
  ell(ctx, x + 5.7 * z, y - 14.6 * z - wave * 1.2 * z, 1.1 * z, 1.1 * z, "#d6a274");
  // head, beard, turban with a jewel
  ell(ctx, x, y - 14.5 * z, 2.5 * z, 2.7 * z, "#d6a274");
  ctx.fillStyle = "#292524";
  ctx.beginPath();
  ctx.moveTo(x - 2.2 * z, y - 14 * z);
  ctx.quadraticCurveTo(x, y - 9.5 * z, x + 2.2 * z, y - 14 * z);
  ctx.closePath();
  ctx.fill();
  ell(ctx, x, y - 17.6 * z, 3.4 * z, 2.4 * z, "#fafaf9");
  ell(ctx, x, y - 19.2 * z, 2.4 * z, 1.8 * z, "#f5f5f4");
  ctx.strokeStyle = "#d6d3d1";
  ctx.lineWidth = 0.6 * z;
  ctx.beginPath();
  ctx.moveTo(x - 3 * z, y - 18.4 * z);
  ctx.quadraticCurveTo(x, y - 16.6 * z, x + 3 * z, y - 18.4 * z);
  ctx.stroke();
  ell(ctx, x, y - 18 * z, 0.9 * z, 0.9 * z, "#10b981");
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.moveTo(x + 0.4 * z, y - 19 * z);
  ctx.quadraticCurveTo(x + 2 * z, y - 23 * z, x + 3.4 * z, y - 22.5 * z);
  ctx.quadraticCurveTo(x + 1.8 * z, y - 21 * z, x + 1.2 * z, y - 19 * z);
  ctx.fill();
}

export function drawCaravan(ctx: CanvasRenderingContext2D, px: number, py: number, s: number, time: number, opts: { night: boolean; label?: string }) {
  const k = 1 / s;
  // readable from afar, true to size close up
  const z = Math.max(0.55, Math.min(1.6, s)) * k * 1.7;
  ctx.save();
  if (s < 0.25) {
    // overview: one bright beacon
    const p = 0.7 + 0.3 * Math.sin(time / 400);
    ell(ctx, px, py - 10 * k, 12 * k, 12 * k, `rgba(251,191,36,${0.35 * p})`);
    ell(ctx, px, py - 10 * k, 6 * k, 6 * k, "#f59e0b");
    ctx.font = `700 ${9 * k}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#1c1917";
    ctx.fillText("✦", px, py - 10 * k);
  } else {
    gate(ctx, px - 18 * z, py - 6 * z, z, time);
    tent(ctx, px, py, z, opts.night, time);
    camel(ctx, px + 20 * z, py + 6 * z, z, time);
    merchant(ctx, px - 2 * z, py + 10 * z, z, time);
  }
  if (opts.label && s >= 0.25) {
    ctx.font = `700 ${11 * k}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const w = ctx.measureText(opts.label).width + 14 * k;
    const ly = py - 46 * z;
    ctx.fillStyle = "rgba(76,29,149,0.9)";
    ctx.beginPath();
    ctx.roundRect(px - w / 2, ly - 9 * k, w, 18 * k, 9 * k);
    ctx.fill();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1 * k;
    ctx.stroke();
    ctx.fillStyle = "#fde68a";
    ctx.fillText(opts.label, px, ly + 0.5 * k);
  }
  ctx.restore();
}
