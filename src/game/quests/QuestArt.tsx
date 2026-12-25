import type { ReactNode } from "react";
import { Cloud, Ground, Palm, Pine, SKY, Scene, Sea, Smoke, Stars, Sun, Worker } from "@/game/art/kit";
import type { Quest } from "./api";

const Pin = ({ x, y }: { x: number; y: number }) => (
  <g><ellipse cx={x} cy={y + 2} rx="16" ry="5" fill="#000" opacity="0.25" /><g className="art-lift"><path d={`M${x} ${y - 4} Q${x - 30} ${y - 40} ${x - 22} ${y - 56} A24 24 0 0 1 ${x + 22} ${y - 56} Q${x + 30} ${y - 40} ${x} ${y - 4}Z`} fill="#f43f5e" stroke="#fff" strokeWidth="3" /><circle cx={x} cy={y - 48} r="10" fill="#fff" /></g></g>
);
const House = ({ x, y, c = "#f8fafc", roof = "#dc2626" }: { x: number; y: number; c?: string; roof?: string }) => (
  <g><rect x={x} y={y - 26} width="36" height="26" fill={c} /><path d={`M${x - 5} ${y - 25} l23 -19 l23 19Z`} fill={roof} /><rect x={x + 14} y={y - 15} width="9" height="15" fill="#78350f" /><rect x={x + 4} y={y - 18} width="7" height="7" fill="#fde68a" /><rect x={x + 26} y={y - 18} width="7" height="7" fill="#fde68a" /></g>
);
const Tower = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) => (
  <g><rect x={x} y={y - h} width={w} height={h} fill={c} />{Array.from({ length: Math.floor((h - 8) / 10) }, (_, i) => <path key={i} d={`M${x + 4} ${y - h + 9 + i * 10} h${w - 8}`} stroke="#fde68a" strokeWidth="4" strokeDasharray="5 4" opacity={i % 3 ? 0.85 : 0.4} />)}</g>
);

type Land = "city" | "sand" | "snow" | "tropic" | "rock" | "green";
const LAND: Record<string, Land> = {
  metropolis: "city", deco: "city", industrial: "city", airport: "city", desert: "sand", dunes: "sand", savanna: "sand", tundra: "snow",
  oceania: "tropic", isles: "tropic", jungle: "tropic", hills: "rock", volcanic: "rock",
};
const VISIT: Record<Land, () => ReactNode> = {
  city: () => <Scene sky={SKY.dusk}><Ground c="#334155" />{[[18, 62, 28, "#1e293b"], [52, 92, 32, "#312e81"], [92, 56, 26, "#1e293b"], [206, 74, 28, "#1e293b"], [240, 102, 32, "#3b0764"], [278, 64, 30, "#1e293b"]].map(([x, h, w, c], i) => <Tower key={i} x={x as number} y={126} w={w as number} h={h as number} c={c as string} />)}<path d="M0 146 h320" stroke="#fde68a" strokeWidth="3" strokeDasharray="16 12" className="art-belt" /><Pin x={162} y={130} /></Scene>,
  sand: () => <Scene sky={SKY.sand}><Sun c="#fff7ed" /><path d="M0 110 Q70 66 150 104 T320 86 V160 H0Z" fill="#fbbf24" /><path d="M0 130 Q90 108 190 128 T320 120 V160 H0Z" fill="#f59e0b" /><path d="M46 132 V92 M46 114 h-14 v-14 M46 106 h14 v-14" stroke="#15803d" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" /><House x={228} y={130} c="#fef3c7" roof="#b45309" /><Pin x={150} y={134} /></Scene>,
  snow: () => <Scene sky={SKY.snow}><path d="M0 124 L70 44 L124 104 L190 30 L320 124Z" fill="#94a3b8" /><path d="M70 44 L92 70 L74 78 L62 66 L46 72Z M190 30 L222 64 L196 74 L182 58 L160 68Z" fill="#fff" /><Ground c="#f1f5f9" /><Pine x={40} y={130} h={52} c="#0f766e" /><Pine x={292} y={132} h={60} c="#0f766e" /><House x={222} y={132} c="#b45309" roof="#fff" /><Pin x={152} y={136} /></Scene>,
  tropic: () => <Scene sky={SKY.sea}><Sun /><Cloud x={70} y={30} /><Sea y={104} /><path d="M50 134 Q160 88 272 134 Q160 158 50 134Z" fill="#fde68a" /><path d="M84 126 Q160 96 236 126Z" fill="#4ade80" /><Palm x={92} y={128} s={1.2} /><Palm x={234} y={128} /><House x={190} y={124} c="#fff" roof="#f97316" /><Pin x={152} y={130} /></Scene>,
  rock: () => <Scene sky={SKY.dawn}><path d="M10 128 L96 40 L150 96 L212 24 L312 128Z" fill="#6b5b73" /><path d="M212 24 L312 128 H236 L200 74Z" fill="#3b2f4a" opacity="0.6" /><path d="M212 24 L236 50 L214 58 L200 44 L188 52Z" fill="#fff" /><Ground c="#4d7c0f" /><Pine x={36} y={132} h={46} /><House x={246} y={132} /><Pin x={150} y={136} /></Scene>,
  green: () => <Scene sky={SKY.day}><Sun /><Cloud x={64} y={30} /><Ground c="#65a30d" back="#4ade80" /><Pine x={28} y={126} h={58} /><Pine x={62} y={130} h={44} c="#15803d" /><Pine x={296} y={128} h={62} /><House x={216} y={132} /><path d="M150 160 Q150 140 170 130" stroke="#fef3c7" strokeWidth="9" fill="none" /><Pin x={140} y={134} /></Scene>,
};

const Play = () => (
  <Scene sky={["#2e1065", "#db2777"]}>
    <Stars /><Ground c="#4c1d95" />
    <path d="M22 78 L82 34 L142 78Z" fill="#f43f5e" /><path d="M42 78 L82 34 L62 78Z M102 78 L82 34 L122 78Z" fill="#fff" /><path d="M30 78 h104 v50 h-104Z" fill="#be123c" /><path d="M66 128 V92 q16 -16 32 0 v36Z" fill="#fde047" className="art-glow" /><path d="M82 34 V18 l14 5 l-14 5" fill="#fde047" stroke="#fde047" strokeWidth="2" />
    <path d="M182 134 V48 q0 -10 10 -10 h62 q10 0 10 10 v86Z" fill="#0891b2" /><rect x="190" y="44" width="66" height="13" rx="4" fill="#fde047" className="art-glow" /><rect x="193" y="62" width="60" height="38" rx="4" fill="#020617" />
    <path d="M207 94 l7 -14 l7 14 l-7 5Z" fill="#22d3ee" className="art-blink" /><circle cx="236" cy="78" r="9" fill="none" stroke="#f43f5e" strokeWidth="4" /><circle cx="236" cy="78" r="2.500" fill="#f43f5e" /><path d="M200 70 h13 M206 70 v8" stroke="#a3e635" strokeWidth="3" />
    <path d="M182 104 h82 l6 14 h-94Z" fill="#164e63" /><path d="M206 112 V103" stroke="#e2e8f0" strokeWidth="3" /><circle cx="206" cy="101" r="5" fill="#f43f5e" /><circle cx="232" cy="111" r="4" fill="#fde047" /><circle cx="246" cy="111" r="4" fill="#4ade80" />
    <Worker x={292} y={146} c="#22d3ee" hat="#7c3aed" />
  </Scene>
);
const Civic = () => (
  <Scene sky={SKY.dawn}>
    <Ground c="#4d7c0f" /><path d="M40 130 h184 M48 122 h168" stroke="#cbd5e1" strokeWidth="9" /><path d="M56 118 V74 M88 74 V118 M120 74 V118 M152 74 V118 M184 74 V118 M208 74 V118" stroke="#f8fafc" strokeWidth="13" /><rect x="44" y="62" width="176" height="13" fill="#e2e8f0" /><path d="M92 62 A40 36 0 0 1 172 62Z" fill="#0ea5e9" /><path d="M132 26 V10 l18 6 l-18 6" stroke="#fde047" strokeWidth="2" fill="#fde047" />
    <g className="art-lift"><path d="M246 48 h34 v40 h-34Z" fill="#fff" stroke="#cbd5e1" /><path d="M252 66 l8 9 l14 -18" stroke="#16a34a" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g><rect x="228" y="86" width="70" height="54" rx="4" fill="#4338ca" /><rect x="224" y="82" width="78" height="10" rx="3" fill="#6366f1" /><path d="M242 87 h42" stroke="#0f172a" strokeWidth="4" /><path d="M263 102 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1Z" fill="#fde047" />
  </Scene>
);
const Train = () => (
  <Scene sky={SKY.day}>
    <Cloud x={256} y={30} /><Ground c="#65a30d" back="#4ade80" y={118} /><path d="M0 140 H320" stroke="#475569" strokeWidth="4" /><path d="M0 146 H320" stroke="#78350f" strokeWidth="6" strokeDasharray="7 9" className="art-belt" />
    <g className="art-bob"><path d="M18 78 H214 Q276 80 296 124 Q297 134 286 134 H18Z" fill="#f8fafc" /><path d="M18 112 H290 Q297 126 290 134 H18Z" fill="#06b6d4" /><path d="M222 86 Q258 90 274 108 H222Z" fill="#0f172a" />{[30, 64, 98, 132, 166].map((x) => <rect key={x} x={x} y="86" width="25" height="18" rx="4" fill="#0c4a6e" />)}<path d="M200 82 v50" stroke="#94a3b8" strokeWidth="2" /><circle cx="284" cy="122" r="4" fill="#fde047" className="art-glow" /></g>
  </Scene>
);
const Ferry = () => (
  <Scene sky={SKY.sea}>
    <Sun /><Cloud x={56} y={28} /><g className="art-bob"><Smoke x={184} y={34} /><path d="M176 40 h18 v26 h-18Z" fill="#dc2626" /><rect x="96" y="64" width="120" height="22" fill="#f8fafc" /><rect x="78" y="84" width="168" height="24" fill="#e2e8f0" />{[88, 112, 136, 160, 184, 208].map((x) => <rect key={x} x={x} y="90" width="14" height="10" rx="2" fill="#0369a1" />)}<path d="M104 70 h100" stroke="#0369a1" strokeWidth="7" strokeDasharray="12 7" /><path d="M46 106 H284 L262 140 H70Z" fill="#1d4ed8" /><path d="M50 113 H279" stroke="#fff" strokeWidth="4" /></g><g transform="translate(0 14)"><Sea y={112} /></g>
  </Scene>
);
const Plane = () => (
  <Scene sky={["#1d4ed8", "#bae6fd"]}>
    <Sun x={52} y={36} /><Cloud x={262} y={128} s={1.8} /><Cloud x={66} y={122} s={1.5} /><Cloud x={286} y={40} />
    <g className="art-bob"><g transform="rotate(-8 160 80)"><path d="M46 78 L30 40 H52 L78 70Z" fill="#f43f5e" /><path d="M40 78 Q46 66 76 66 H232 Q276 70 286 86 Q276 100 232 100 H92 Q52 98 40 78Z" fill="#f8fafc" /><path d="M46 88 Q160 92 284 88 Q270 100 232 100 H92 Q62 99 46 88Z" fill="#06b6d4" /><path d="M246 74 Q264 76 272 83 H246Z" fill="#0f172a" /><path d="M92 79 H232" stroke="#0369a1" strokeWidth="8" strokeDasharray="8 8" /><path d="M150 90 L104 134 H130 L200 90Z" fill="#cbd5e1" /><path d="M160 68 L132 38 H148 L192 68Z" fill="#94a3b8" /></g></g>
  </Scene>
);
/** NICS AI: a living light that asks. */
const Orb = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle r="42" fill="#22d3ee" opacity="0.14" className="art-glow" /><circle r="31" fill="#0e7490" /><circle r="31" fill="none" stroke="#67e8f9" strokeWidth="3" /><ellipse rx="44" ry="13" fill="none" stroke="#a5f3fc" strokeWidth="2" opacity="0.7" transform="rotate(-18)" /><g className="art-blink"><circle cx="-11" cy="-3" r="5" fill="#ecfeff" /><circle cx="11" cy="-3" r="5" fill="#ecfeff" /></g><path d="M-10 11 q10 9 20 0" stroke="#ecfeff" strokeWidth="3.500" fill="none" strokeLinecap="round" /></g>
);
const TOPIC: Record<Extract<Quest, { id: "ask" }>["topic"], () => ReactNode> = {
  citizens: () => <g>{["#f97316", "#22d3ee", "#a3e635", "#f43f5e"].map((c, i) => <g key={c} transform={`translate(${184 + i * 34} ${i % 2 ? 134 : 142}) scale(1.5)`}><Worker x={0} y={0} c={c} hat="#78350f" /></g>)}</g>,
  districts: () => <g stroke="#ecfeff" strokeWidth="3"><path d="M176 64 L220 50 L232 90 L186 102Z" fill="#4ade80" /><path d="M220 50 L276 60 L270 94 L232 90Z" fill="#fbbf24" /><path d="M186 102 L232 90 L238 132 L180 138Z" fill="#38bdf8" /><path d="M232 90 L270 94 L294 126 L238 132Z" fill="#f472b6" /></g>,
  council: () => <g>{Array.from({ length: 11 }, (_, i) => { const a = Math.PI - (Math.PI * i) / 10; return <circle key={i} cx={236 + Math.cos(a) * 56} cy={126 - Math.sin(a) * 60} r="8.500" fill="#fde047" stroke="#713f12" strokeWidth="2" />; })}<rect x="216" y="104" width="40" height="28" rx="3" fill="#6366f1" /><path d="M224 114 h24 M224 122 h24" stroke="#e0e7ff" strokeWidth="3" /></g>,
  treasury: () => <g>{[[186, 3], [220, 5], [254, 4]].flatMap(([x, k]) => Array.from({ length: k }, (_, i) => <g key={`${x}${i}`}><ellipse cx={x} cy={136 - i * 13} rx="18" ry="8" fill="#b45309" /><ellipse cx={x} cy={131 - i * 13} rx="18" ry="8" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.500" /></g>))}</g>,
};

/** Picture of what the quest asks for. */
export const QuestArt = ({ quest: q, biome }: { quest: Quest; biome?: string }) => {
  switch (q.id) {
    case "visit": return VISIT[LAND[biome ?? ""] ?? "green"]();
    case "play": return <Play />;
    case "civic": return <Civic />;
    case "ride": return q.mode === "train" ? <Train /> : q.mode === "ferry" ? <Ferry /> : <Plane />;
    case "ask": return <Scene sky={SKY.night}><Stars /><Orb x={86} y={84} s={1.25} /><path d="M132 40 q0 -16 16 -16 q16 0 16 15 q0 10 -14 16 v8" stroke="#fde047" strokeWidth="7" fill="none" strokeLinecap="round" className="art-blink" /><circle cx="150" cy="78" r="4.500" fill="#fde047" />{TOPIC[q.topic]?.()}</Scene>;
  }
};

/** First Light Tower at night, where NICS AI lives and writes the quests. */
export const QuestsBanner = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 960 240" preserveAspectRatio="xMaxYMax slice" className={className} aria-hidden>
    <defs>
      <linearGradient id="q-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#020617" /><stop offset="0.7" stopColor="#312e81" /><stop offset="1" stopColor="#7c3aed" /></linearGradient>
      <linearGradient id="q-beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#67e8f9" stopOpacity="0.6" /><stop offset="1" stopColor="#67e8f9" stopOpacity="0" /></linearGradient>
    </defs>
    <rect width="960" height="240" fill="url(#q-sky)" /><Stars /><g transform="translate(320 0)"><Stars /></g><g transform="translate(640 0)"><Stars /></g>
    <path d="M736 46 L330 4 V108Z" fill="url(#q-beam)" className="art-glow" />
    {[[470, 60, 34], [512, 96, 38], [558, 70, 30], [596, 118, 36], [640, 82, 34], [800, 100, 36], [844, 70, 32], [884, 124, 38], [928, 80, 32]].map(([x, h, w]) => <Tower key={x} x={x} y={222} w={w} h={h} c="#1e1b4b" />)}
    <path d="M704 222 L716 62 H756 L768 222Z" fill="#0e7490" /><path d="M736 222 V62 H756 L768 222Z" fill="#083344" /><path d="M713 90 h46 M711 114 h50 M709 138 h54 M708 162 h57 M706 186 h60" stroke="#67e8f9" strokeWidth="3" /><path d="M722 62 L736 14 L750 62Z" fill="#a5f3fc" /><g transform="translate(736 48)"><circle r="19" fill="#22d3ee" opacity="0.4" className="art-glow" /><circle r="9" fill="#ecfeff" /></g>
    <path d="M0 226 Q240 206 480 222 T960 218 V240 H0Z" fill="#020617" />
  </svg>
);
