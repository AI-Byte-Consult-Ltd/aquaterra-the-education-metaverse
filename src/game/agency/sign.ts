/**
 * The sign on a plot that its owner sells: a carved cedar board with a gilded edge on two posts, in the
 * manner of the founders' name plates. Vector drawing in map units, the feet stand at (x, y).
 */
export interface PlotSale { price: number; mine: boolean }

const n = (v: number) => v.toLocaleString("en");

export function drawSaleSign(ctx: CanvasRenderingContext2D, x: number, y: number, word: string, price: number, night: boolean, size = 1) {
  const big = "800 3.1px Inter, system-ui, sans-serif";
  const money = "italic 700 4px Georgia, 'Noto Serif', serif";
  const sum = `${n(price)} TIDE`;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.font = big;
  const a = ctx.measureText(word).width;
  ctx.font = money;
  const w = Math.min(46, Math.max(a, ctx.measureText(sum).width)) / 2 + 2.6;
  const top = -19;
  const h = 11.6;
  ctx.fillStyle = "rgba(0,0,0,0.26)";
  ctx.beginPath();
  ctx.ellipse(1.4, 0.2, w + 1, 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // two turned posts with golden caps
  for (const s of [-1, 1]) {
    const px = s * (w - 2);
    ctx.fillStyle = "rgb(78,48,28)";
    ctx.fillRect(px - 0.6, top - 1.6, 1.2, 1.6 - top);
    ctx.fillStyle = "rgb(246,204,112)";
    ctx.beginPath();
    ctx.arc(px, top - 2, 1, 0, Math.PI * 2);
    ctx.fill();
  }
  const board = (m: number) => {
    ctx.beginPath();
    ctx.roundRect(-w + m, top + m, 2 * (w - m), h - 2 * m, 1.6 - m * 0.6);
  };
  if (night) {
    const glow = ctx.createRadialGradient(0, top + h / 2, 2, 0, top + h / 2, w * 1.5);
    glow.addColorStop(0, "rgba(255,206,110,0.5)");
    glow.addColorStop(1, "rgba(255,206,110,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-w * 1.5, top + h / 2 - w * 1.5, w * 3, w * 3);
  }
  const wood = ctx.createLinearGradient(0, top, 0, top + h);
  wood.addColorStop(0, "rgb(150,92,52)");
  wood.addColorStop(1, "rgb(92,52,28)");
  board(0);
  ctx.fillStyle = wood;
  ctx.fill();
  board(0.6);
  ctx.strokeStyle = "rgb(246,204,112)";
  ctx.lineWidth = 0.4;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgb(255,247,226)";
  ctx.font = big;
  ctx.fillText(word, 0, top + 3.6, 2 * (w - 2));
  ctx.fillStyle = "rgb(255,220,130)";
  ctx.font = money;
  ctx.fillText(sum, 0, top + 8, 2 * (w - 2));
  ctx.restore();
}

/** Far away the board is too small to read: a tag of constant size on the screen (k: map units per pixel). */
export function drawSaleTag(ctx: CanvasRenderingContext2D, x: number, y: number, price: number, k: number) {
  const text = n(price);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.font = "700 11px Inter, system-ui, sans-serif";
  const w = ctx.measureText(text).width + 26;
  ctx.beginPath();
  ctx.moveTo(-5, -9);
  ctx.lineTo(0, -1);
  ctx.lineTo(5, -9);
  ctx.closePath();
  ctx.fillStyle = "rgb(104,60,32)";
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-w / 2, -27, w, 19, 6);
  ctx.fill();
  ctx.strokeStyle = "rgb(246,204,112)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // a price tag
  ctx.fillStyle = "rgb(255,214,112)";
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 6, -17.5);
  ctx.lineTo(-w / 2 + 10, -22);
  ctx.lineTo(-w / 2 + 16, -22);
  ctx.lineTo(-w / 2 + 16, -13);
  ctx.lineTo(-w / 2 + 10, -13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgb(104,60,32)";
  ctx.beginPath();
  ctx.arc(-w / 2 + 10, -17.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgb(255,241,205)";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, -w / 2 + 20, -17);
  ctx.restore();
}
