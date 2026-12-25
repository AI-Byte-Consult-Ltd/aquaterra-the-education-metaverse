/**
 * What workers wear on the map: every trade has its own clothes and tool, so one look tells who works where.
 */
type Hat = "straw" | "southwester" | "beanie" | "helmet" | "lamp" | "welder" | "cap";
type Tool = "rake" | "net" | "axe" | "pick" | "shovel" | "wrench" | "tongs" | "hammer";
export interface Outfit {
  hat: Hat;
  hatColor: string;
  shirt: string;
  trousers: string;
  /** colour of the lines of a plaid shirt */
  plaid?: string;
  /** bib and apron over the shirt */
  apron?: string;
  /** a safety vest: the stripe across the chest */
  stripe?: string;
  /** a raincoat reaches the knees */
  long?: boolean;
  tool: Tool;
}

const MINER = { hat: "lamp", shirt: "#6b7280", trousers: "#374151", tool: "pick" } as const;
export const OUTFITS: Record<string, Outfit> = {
  farm: { hat: "straw", hatColor: "#f2d06b", shirt: "#e8e2d0", trousers: "#3f6ea8", apron: "#3f6ea8", tool: "rake" },
  seafarm: { hat: "southwester", hatColor: "#ffd21f", shirt: "#ffd21f", trousers: "#2f6f5e", long: true, tool: "net" },
  timber: { hat: "beanie", hatColor: "#7a1f1f", shirt: "#c23b2e", plaid: "#3a0f0f", trousers: "#3b4a63", tool: "axe" },
  quarry: { ...MINER, hatColor: "#f4f4f0", shirt: "#8a8f99" },
  claypit: { hat: "straw", hatColor: "#c98f52", shirt: "#b5653a", trousers: "#5b3a26", tool: "shovel" },
  sandpit: { hat: "cap", hatColor: "#e9dcb8", shirt: "#e0b96a", trousers: "#7a6a4a", tool: "shovel" },
  ironmine: { ...MINER, hatColor: "#ffcc33" },
  coppermine: { ...MINER, hatColor: "#e07b39", shirt: "#5f7f78" },
  goldmine: { ...MINER, hatColor: "#ffd94d", shirt: "#7a6233" },
  oilwell: { hat: "helmet", hatColor: "#ff7a1a", shirt: "#1f3a5f", stripe: "#ffb020", trousers: "#1f3a5f", tool: "wrench" },
  oilrig: { hat: "helmet", hatColor: "#ffffff", shirt: "#ff6a1a", stripe: "#eaf2f8", trousers: "#ff6a1a", tool: "wrench" },
  brickworks: { hat: "cap", hatColor: "#8a4a2f", shirt: "#e9ded0", apron: "#a5512f", trousers: "#4a3a32", tool: "hammer" },
  steelmill: { hat: "welder", hatColor: "#4b5563", shirt: "#59626f", apron: "#8a5a34", trousers: "#2b313b", tool: "tongs" },
  glassworks: { hat: "beanie", hatColor: "#2aa7b8", shirt: "#dff3f5", apron: "#2a7f8f", trousers: "#37474f", tool: "tongs" },
  cementworks: { hat: "helmet", hatColor: "#dfe5ea", shirt: "#9aa5ad", stripe: "#d9ff3d", trousers: "#6b757d", tool: "shovel" },
  buildersyard: { hat: "helmet", hatColor: "#facc15", shirt: "#f97316", stripe: "#f7ff8a", trousers: "#33415c", tool: "hammer" },
};
const OTHER: Outfit = OUTFITS.buildersyard;
export const outfitOf = (kind?: string): Outfit => (kind && OUTFITS[kind]) || OTHER;

const SKIN = ["#f1c27d", "#c68642", "#ffdbac", "#8d5524", "#e0ac69"];

/** The head of a tool by the step of the tools: none, stone, bronze, iron, chrome, sea glass, titanium, NICS light. */
export const TOOL_COLORS = ["#c9d1d9", "#8f8a80", "#c98a3c", "#7f8b99", "#ffd84a", "#4fd6e0", "#f4f7ff", "#b58bff"];

/** look: grade of the trade (0..5) x 10 + step of the tools (0..7). One worker standing at (x, y); z = size of a step. step: -1..1 swing of the legs, n: steady number for the face. */
export function drawWorker(ctx: CanvasRenderingContext2D, x: number, y: number, z: number, kind: string | undefined, step: number, n: number, look = 0) {
  const grade = Math.floor(look / 10);
  const tools = look % 10;
  const o = outfitOf(kind);
  const line = (x0: number, y0: number, x1: number, y1: number, color: string, w: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w * z;
    ctx.beginPath();
    ctx.moveTo(x + x0 * z, y + y0 * z);
    ctx.lineTo(x + x1 * z, y + y1 * z);
    ctx.stroke();
  };
  const box = (x0: number, y0: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + x0 * z, y + y0 * z, w * z, h * z);
  };
  const oval = (cx: number, cy: number, rx: number, ry: number, color: string, from = 0, to = Math.PI * 2) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x + cx * z, y + cy * z, rx * z, ry * z, 0, from, to);
    ctx.fill();
  };
  ctx.lineCap = "round";
  oval(0, 0, 4, 1.8, "rgba(0,0,0,0.25)");
  line(-1.2, -5, -1.2 - step * 1.6, 0, o.trousers, 1.7);
  line(1.2, -5, 1.2 + step * 1.6, 0, o.trousers, 1.7);
  drawTool(o.tool, line, oval, step, TOOL_COLORS[Math.min(tools, 7)]);
  if (tools >= 4) oval(4.8, -11.6 + step * 0.6, 2.4, 2.4, `${TOOL_COLORS[Math.min(tools, 7)]}55`);
  box(-2.6, -11, 5.2, o.long ? 8.2 : 6.5, o.shirt);
  if (o.plaid) {
    line(-0.9, -11, -0.9, -4.6, o.plaid, 0.5);
    line(0.9, -11, 0.9, -4.6, o.plaid, 0.5);
    line(-2.6, -9, 2.6, -9, o.plaid, 0.5);
    line(-2.6, -6.8, 2.6, -6.8, o.plaid, 0.5);
  }
  if (o.apron) {
    box(-1.7, -9, 3.4, 5.4, o.apron);
    line(-1.4, -9, -1.8, -11, o.apron, 0.6);
    line(1.4, -9, 1.8, -11, o.apron, 0.6);
  }
  if (o.stripe) box(-2.6, -8.4, 5.2, 1.2, o.stripe);
  // the arm that holds the tool
  line(2.4, -10, 3.7, -7 + step * 0.6, o.shirt, 1.4);
  const skin = SKIN[Math.abs(Math.floor(n)) % SKIN.length];
  oval(3.8, -6.6 + step * 0.6, 0.8, 0.8, skin);
  oval(0, -13.2, 2.2, 2.2, skin);
  // the grade of the trade: a neckerchief, a belt, golden shoulders, a golden hat with a star
  if (grade >= 1) box(-1.8, -11.2, 3.6, 1, "#e4483a");
  if (grade >= 2) box(-2.6, -5.6, 5.2, 0.9, "#7a4a22");
  if (grade >= 3) for (const dx of [-3, 1.4]) box(dx, -11.2, 1.6, 0.9, "#ffcf4a");
  if (grade >= 4) oval(-1.2, -8.8, 0.8, 0.8, "#ffcf4a");
  const c = grade >= 5 ? "#ffcf4a" : o.hatColor;
  if (o.hat === "straw") {
    oval(0, -14.4, 4.3, 1.2, c);
    oval(0, -14.6, 2.1, 2, c, Math.PI, 0);
    line(-2, -14.9, 2, -14.9, "#a8543a", 0.6);
  } else if (o.hat === "southwester") {
    oval(0, -13.8, 2.8, 2.9, c, Math.PI, 0);
    line(-3.4, -13.1, 2.9, -14, c, 1);
  } else if (o.hat === "beanie") {
    oval(0, -13.9, 2.4, 2.6, c, Math.PI, 0);
    oval(0, -16.6, 0.7, 0.7, "#f3efe6");
  } else if (o.hat === "cap") {
    oval(0, -13.9, 2.4, 2.2, c, Math.PI, 0);
    line(1, -13.9, 3.6, -13.7, c, 0.8);
  } else if (o.hat === "welder") {
    oval(0, -13.9, 2.7, 2.7, c, Math.PI, 0);
    box(-1.7, -14, 3.6, 2.2, "#2b313b");
    box(-1.1, -13.5, 2.4, 0.8, "#ffb347");
  } else {
    oval(0, -14, 2.7, 2.7, c, Math.PI, 0);
    line(-3, -14, 3, -14, c, 0.8);
    if (o.hat === "lamp") {
      oval(1.2, -15.3, 1.8, 1.8, "rgba(255,244,170,0.45)");
      oval(1.2, -15.3, 0.8, 0.8, "#fffbe0");
    }
  }
}

/** Under a worker on the water: a log raft at the workplace, a rowing boat on the way. Returns how much the deck rocks. */
export function drawRaft(ctx: CanvasRenderingContext2D, x: number, y: number, z: number, time: number, boat: boolean): number {
  const rock = Math.sin(time / 520) * 0.7 * z;
  const oval = (cy: number, rx: number, ry: number) => {
    ctx.beginPath();
    ctx.ellipse(x, y + cy * z, rx * z, ry * z, 0, 0, Math.PI * 2);
  };
  // two rings on the water
  ctx.lineWidth = 0.5 * z;
  for (const i of [0, 1]) {
    const p = (time / 2400 + i / 2) % 1;
    ctx.strokeStyle = `rgba(225,245,255,${0.5 * (1 - p)})`;
    oval(1, 9 + p * 4, 4 + p * 2);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y + rock);
  ctx.scale(z, z);
  if (boat) {
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath();
    ctx.moveTo(-10.5, -2.4);
    ctx.quadraticCurveTo(-7.5, 4, 0, 4);
    ctx.quadraticCurveTo(7.5, 4, 10.5, -2.4);
    ctx.quadraticCurveTo(0, 0.6, -10.5, -2.4);
    ctx.fill();
    ctx.strokeStyle = "#e9cfa4";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-10.5, -2.4);
    ctx.quadraticCurveTo(0, 0.6, 10.5, -2.4);
    ctx.stroke();
    // one oar over the side
    const row = Math.sin(time / 300) * 2.5;
    ctx.strokeStyle = "#d9b27c";
    ctx.beginPath();
    ctx.moveTo(3, -6);
    ctx.lineTo(9 + row, 4.5);
    ctx.stroke();
  } else {
    // five logs side by side, tied with two ropes, in the slant of the map
    for (let i = 0; i < 5; i++) {
      const dx = (i - 2) * 2.6;
      const dy = (i - 2) * 1.3;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#5d3a1e";
      ctx.lineWidth = 3.1;
      ctx.beginPath();
      ctx.moveTo(dx - 4.6, dy + 3.1);
      ctx.lineTo(dx + 4.6, dy - 1.5);
      ctx.stroke();
      ctx.strokeStyle = i % 2 ? "#a8713f" : "#b98049";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(dx - 4.6, dy + 2.4);
      ctx.lineTo(dx + 4.6, dy - 2.2);
      ctx.stroke();
      ctx.fillStyle = "#e3c08c";
      ctx.beginPath();
      ctx.arc(dx - 4.6, dy + 2.4, 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#f0e2c0";
    ctx.lineWidth = 0.7;
    for (const u of [-2.4, 2.4]) {
      ctx.beginPath();
      ctx.moveTo(-5.4 + u, -2.8 - u / 2);
      ctx.lineTo(5.4 + u, 2.6 - u / 2);
      ctx.stroke();
    }
  }
  ctx.restore();
  return rock;
}

function drawTool(tool: Tool, line: (x0: number, y0: number, x1: number, y1: number, c: string, w: number) => void, oval: (x: number, y: number, rx: number, ry: number, c: string) => void, step: number, steel: string) {
  const s = step * 0.6;
  const wood = "#9a6b3f";
  if (tool === "rake") {
    line(4, 0, 4.4, -13 + s, wood, 0.7);
    line(2.8, -13 + s, 6, -13 + s, steel, 0.8);
    for (const dx of [2.8, 4.4, 6]) line(dx, -13 + s, dx, -14.6 + s, steel, 0.6);
  } else if (tool === "net") {
    line(3.6, -4, 5.4, -12 + s, wood, 0.7);
    oval(5.8, -13.4 + s, 1.9, 1.5, "rgba(235,245,250,0.6)");
  } else if (tool === "axe") {
    line(3.6, -4, 4.6, -11.5 + s, wood, 0.8);
    line(4.4, -11 + s, 6.6, -11.4 + s, steel, 2);
  } else if (tool === "pick") {
    line(3.6, -4, 4.4, -12 + s, wood, 0.8);
    line(2.4, -11 + s, 4.4, -12.4 + s, steel, 0.9);
    line(4.4, -12.4 + s, 6.8, -11.2 + s, steel, 0.9);
  } else if (tool === "shovel") {
    line(4.2, -11 + s, 4.2, -2.4, wood, 0.7);
    oval(4.2, -1.4, 1.2, 1.7, steel);
  } else if (tool === "wrench") {
    line(3.8, -6.6 + s, 5.6, -9.6 + s, steel, 1);
    oval(5.9, -10 + s, 1, 1, steel);
  } else if (tool === "tongs") {
    line(3.8, -6.6 + s, 6.4, -5 + s, "#6b7280", 0.8);
    oval(6.8, -4.8 + s, 1.1, 0.8, "#ff8a2a");
  } else {
    line(3.8, -6.6 + s, 4.8, -10 + s, wood, 0.8);
    line(3.8, -10.4 + s, 6, -9.8 + s, steel, 1.5);
  }
}
