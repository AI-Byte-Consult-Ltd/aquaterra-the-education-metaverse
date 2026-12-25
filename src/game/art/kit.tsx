import { useId, type ReactNode } from "react";

/*
 * Small kit for the pictures on game pages: every scene is a 320x160 vector drawing,
 * so it stays sharp on any screen, weighs nothing and works offline in the app.
 * Motion lives in index.css (art-*) and stops for people who prefer less of it.
 */
export type Sky = [string, string];
export const SKY = {
  day: ["#38bdf8", "#bae6fd"], dawn: ["#7c3aed", "#fdba74"], dusk: ["#1e1b4b", "#f97316"], night: ["#020617", "#1e3a8a"],
  forest: ["#0e7490", "#a7f3d0"], sand: ["#fb923c", "#fef3c7"], snow: ["#64748b", "#e0f2fe"], sea: ["#0369a1", "#a5f3fc"], heat: ["#450a0a", "#ea580c"],
} satisfies Record<string, Sky>;

export function Scene({ sky, children, className = "" }: { sky: Sky; children: ReactNode; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" className={`block ${className}`} aria-hidden focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width="320" height="160" fill={`url(#${id})`} />
      {children}
    </svg>
  );
}

export const Sun = ({ x = 262, y = 36, c = "#fef08a" }: { x?: number; y?: number; c?: string }) => (
  <g><circle cx={x} cy={y} r="26" fill={c} opacity="0.25" /><circle cx={x} cy={y} r="15" fill={c} /></g>
);
export const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity="0.75"><g className="art-drift"><ellipse cx="0" cy="0" rx="20" ry="7" /><ellipse cx="-6" cy="-5" rx="9" ry="7" /><ellipse cx="7" cy="-6" rx="11" ry="9" /></g></g>
);
export const Stars = () => (
  <g fill="#fff">{[[20, 18], [58, 40], [96, 14], [133, 32], [204, 16], [236, 44], [282, 20], [304, 52], [168, 48], [36, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 0.9 : 1.6} className={i % 2 ? "art-blink" : undefined} />)}</g>
);
/** Ground with a soft hill line. */
export const Ground = ({ y = 122, c, back }: { y?: number; c: string; back?: string }) => (
  <g>
    {back && <path d={`M0 ${y - 14} Q60 ${y - 40} 130 ${y - 14} T320 ${y - 22} V160 H0Z`} fill={back} />}
    <path d={`M0 ${y} Q80 ${y - 9} 170 ${y} T320 ${y - 3} V160 H0Z`} fill={c} />
  </g>
);
export const Sea = ({ y = 112 }: { y?: number }) => (
  <g>
    <rect y={y} width="320" height="60" fill="#0284c7" />
    <g className="art-wave"><path d={`M-40 ${y + 2} q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V160 H-40Z`} fill="#0ea5e9" /></g>
    <path d={`M20 ${y + 20} h34 M120 ${y + 28} h26 M230 ${y + 18} h40 M70 ${y + 38} h30`} stroke="#bae6fd" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
  </g>
);
export const Smoke = ({ x, y, c = "#f1f5f9" }: { x: number; y: number; c?: string }) => (
  <g fill={c}>{[0, 1, 2].map((i) => <circle key={i} cx={x} cy={y} r="6" className="art-smoke" style={{ animationDelay: `${i * -1.3}s` }} />)}</g>
);
export const Pine = ({ x, y, h = 44, c = "#166534" }: { x: number; y: number; h?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${h / 44})`}>
    <rect x="-2.5" y="-8" width="5" height="8" fill="#713f12" />
    <path d="M0 -44 L10 -27 H6 L14 -16 H9 L17 -6 H-17 L-9 -16 H-14 L-6 -27 H-10Z" fill={c} />
    <path d="M0 -44 L10 -27 H6 L14 -16 H9 L17 -6 H0Z" fill="#000" opacity="0.18" />
  </g>
);
export const Palm = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-2 0 Q2 -24 8 -42 L12 -41 Q7 -22 4 0Z" fill="#92400e" />
    <g fill="#16a34a"><path d="M10 -42 Q-6 -56 -20 -40 Q-6 -46 10 -42" /><path d="M10 -42 Q24 -58 38 -42 Q24 -47 10 -42" /><path d="M10 -42 Q-2 -40 -10 -26 Q0 -36 10 -42" /><path d="M10 -42 Q24 -40 30 -26 Q20 -36 10 -42" /></g>
  </g>
);
export const Barrel = ({ x, y, c = "#1e3a8a" }: { x: number; y: number; c?: string }) => (
  <g><rect x={x} y={y - 20} width="15" height="20" rx="2" fill={c} /><path d={`M${x} ${y - 14} h15 M${x} ${y - 6} h15`} stroke="#fff" opacity="0.35" strokeWidth="1.5" /></g>
);
/** A worker in a hard hat, so that every place looks alive. */
export const Worker = ({ x, y, c = "#f97316", hat = "#facc15" }: { x: number; y: number; c?: string; hat?: string }) => (
  <g transform={`translate(${x} ${y})`}><g className="art-bob">
    <path d="M-3.5 0 V-7 M3.5 0 V-7" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
    <rect x="-6" y="-19" width="12" height="13" rx="4" fill={c} /><circle cx="0" cy="-24" r="5.5" fill="#fcd9b6" /><path d="M-7 -25 a7 7 0 0 1 14 0Z" fill={hat} />
  </g></g>
);
export const Gear = ({ x, y, r = 12, c = "#94a3b8" }: { x: number; y: number; r?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 12})`}><g className="art-spin">
    {[0, 45, 90, 135].map((a) => <rect key={a} x="-2.5" y="-13" width="5" height="26" rx="1" fill={c} transform={`rotate(${a})`} />)}
    <circle r="9.5" fill={c} /><circle r="4" fill="#0f172a" />
  </g></g>
);
