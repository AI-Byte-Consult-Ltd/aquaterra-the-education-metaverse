import type { ReactNode } from "react";
import { Barrel, Cloud, Gear, Ground, Palm, Pine, SKY, Scene, Sea, Smoke, Sun, Worker, type Sky } from "@/game/art/kit";

const Log = ({ x, y }: { x: number; y: number }) => <g><circle cx={x} cy={y} r="8" fill="#b45309" /><circle cx={x} cy={y} r="5.5" fill="#fcd34d" /><circle cx={x} cy={y} r="2.5" fill="none" stroke="#b45309" /></g>;
const Stack = ({ x, y, w = 12, h = 50, c = "#7c2d12" }: { x: number; y: number; w?: number; h?: number; c?: string }) => (
  <g><Smoke x={x + w / 2} y={y - h - 4} /><path d={`M${x} ${y} L${x + 2} ${y - h} h${w - 4} L${x + w} ${y}Z`} fill={c} /><rect x={x + 1} y={y - h + 5} width={w - 2} height="5" fill="#fff" opacity="0.6" /></g>
);
/** A mine in the mountain with a cart of its ore. */
const Mine = ({ rock, dark, ore, sky, shine }: { rock: string; dark: string; ore: string; sky: Sky; shine?: boolean }) => (
  <Scene sky={sky}>
    <Cloud x={52} y={28} />
    <path d="M20 128 L96 30 L132 66 L172 18 L262 128Z" fill={rock} />
    <path d="M172 18 L262 128 H190 L160 70Z M96 30 L70 128 H20Z" fill={dark} opacity="0.55" />
    <path d="M172 18 L188 37 L176 44 L168 36 L160 41 L156 38Z" fill="#fff" opacity="0.85" />
    {[[96, 72], [204, 88], [78, 100], [220, 112], [186, 62]].map(([x, y], i) => <path key={i} d={`M${x} ${y} l7 -6 l8 4 l-3 8 l-9 1Z`} fill={ore} className={shine ? "art-blink" : undefined} style={{ animationDelay: `${i * 0.5}s` }} />)}
    <Ground c="#57534e" y={126} />
    <path d="M118 128 V94 Q142 72 166 94 V128Z" fill="#1c1917" />
    <path d="M118 128 V93 M166 128 V93 M112 92 H172" stroke="#a16207" strokeWidth="7" strokeLinecap="round" />
    <circle cx="142" cy="104" r="9" fill="#fde047" opacity="0.35" /><circle cx="142" cy="104" r="3.5" fill="#fef08a" />
    <path d="M128 142 L320 142" stroke="#a8a29e" strokeWidth="3" /><path d="M140 146 h6 M164 146 h6 M188 146 h6 M212 146 h6 M236 146 h6 M260 146 h6 M284 146 h6" stroke="#78350f" strokeWidth="4" />
    <g className="art-cart">
      <g fill={ore}><circle cx="206" cy="114" r="8" /><circle cx="219" cy="110" r="9" /><circle cx="232" cy="114" r="8" /></g>
      <path d="M194 114 H244 L238 135 H200Z" fill="#475569" /><path d="M194 114 H244" stroke="#94a3b8" strokeWidth="4" /><circle cx="207" cy="138" r="5" fill="#0f172a" /><circle cx="231" cy="138" r="5" fill="#0f172a" />
    </g>
    <Worker x={92} y={140} />
  </Scene>
);

const ART: Record<string, () => ReactNode> = {
  timber: () => (
    <Scene sky={SKY.forest}>
      <Sun /><Ground c="#3f6212" back="#4d7c0f" />
      {[[18, 118, 66], [48, 114, 80], [82, 118, 60], [232, 114, 76], [266, 118, 88], [300, 120, 64]].map(([x, y, h], i) => <Pine key={i} x={x} y={y} h={h} c={i % 2 ? "#166534" : "#15803d"} />)}
      <Smoke x={193} y={62} /><rect x="188" y="64" width="10" height="22" fill="#78716c" />
      <rect x="128" y="92" width="76" height="38" fill="#b45309" /><path d="M128 101 h76 M128 110 h76 M128 119 h76" stroke="#78350f" strokeWidth="2" /><path d="M118 94 L166 64 L214 94Z" fill="#7c2d12" /><rect x="156" y="106" width="18" height="24" fill="#451a03" /><rect x="182" y="102" width="13" height="12" fill="#fde68a" />
      <Log x={70} y={142} /><Log x={87} y={142} /><Log x={104} y={142} /><Log x={78.5} y={128} /><Log x={95.5} y={128} /><Log x={87} y={114} />
      <Worker x={234} y={146} c="#dc2626" />
    </Scene>
  ),
  claypit: () => (
    <Scene sky={SKY.sand}>
      <Cloud x={70} y={30} /><Ground c="#9a3412" back="#65a30d" y={104} />
      <ellipse cx="130" cy="130" rx="122" ry="24" fill="#c2410c" /><ellipse cx="130" cy="135" rx="92" ry="17" fill="#9a3412" /><ellipse cx="130" cy="140" rx="60" ry="10" fill="#7c2d12" /><ellipse cx="124" cy="142" rx="32" ry="4.5" fill="#38bdf8" opacity="0.7" />
      <g><rect x="214" y="84" width="46" height="26" rx="4" fill="#facc15" /><rect x="238" y="62" width="22" height="26" rx="3" fill="#eab308" /><rect x="242" y="66" width="14" height="14" fill="#bae6fd" /><rect x="206" y="110" width="62" height="13" rx="6.5" fill="#1e293b" /><circle cx="214" cy="116.500" r="4" fill="#64748b" /><circle cx="237" cy="116.500" r="4" fill="#64748b" /><circle cx="260" cy="116.500" r="4" fill="#64748b" />
        <g className="art-dig"><path d="M224 90 L182 56 L150 88" fill="none" stroke="#ca8a04" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" /><path d="M140 86 h20 l-2 16 q-10 6 -18 -2Z" fill="#475569" /><ellipse cx="150" cy="87" rx="9" ry="4" fill="#ea580c" /></g></g>
      <Worker x={36} y={122} />
    </Scene>
  ),
  quarry: () => (
    <Scene sky={SKY.day}>
      <Cloud x={250} y={26} /><path d="M0 24 H70 V52 H122 V80 H176 V106 H320 V160 H0Z" fill="#94a3b8" /><path d="M0 24 H70 V34 H0Z M70 52 H122 V61 H70Z M122 80 H176 V88 H122Z" fill="#e2e8f0" />
      <path d="M22 34 V104 M48 34 V104 M94 61 V104 M150 88 V104" stroke="#64748b" strokeWidth="2.500" /><rect y="106" width="320" height="54" fill="#78716c" />
      <path d="M272 128 V36 M196 44 H300" stroke="#f59e0b" strokeWidth="7" /><path d="M272 36 L206 44 M272 36 L298 44" stroke="#fbbf24" strokeWidth="2" /><rect x="288" y="46" width="15" height="13" fill="#475569" /><rect x="260" y="122" width="26" height="9" fill="#475569" />
      <g className="art-lift"><path d="M212 46 V76" stroke="#1e293b" strokeWidth="2" /><path d="M195 78 h34 v22 h-34Z" fill="#e2e8f0" /><path d="M229 78 l7 -6 v22 l-7 6Z" fill="#94a3b8" /><path d="M195 78 l7 -6 h34 l-7 6Z" fill="#f8fafc" /></g>
      {[[92, 126], [128, 126], [110, 106]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width="33" height="20" fill="#cbd5e1" stroke="#64748b" /><rect x={x} y={y} width="33" height="4" fill="#f8fafc" /></g>)}
      <Worker x={64} y={142} />
    </Scene>
  ),
  sandpit: () => (
    <Scene sky={SKY.sand}>
      <Sun c="#fff7ed" /><path d="M0 104 Q60 62 130 98 T320 80 V160 H0Z" fill="#fcd34d" /><path d="M0 126 Q90 100 180 124 T320 116 V160 H0Z" fill="#f59e0b" />
      <path d="M176 138 L228 78 L286 138Z" fill="#fde68a" /><path d="M228 78 L286 138 H238Z" fill="#fbbf24" />
      <path d="M78 134 L222 70" stroke="#334155" strokeWidth="9" strokeLinecap="round" /><path d="M80 129 L220 66" stroke="#fde68a" strokeWidth="4" strokeDasharray="8 6" className="art-belt" /><path d="M116 122 V142 M166 100 V142" stroke="#475569" strokeWidth="5" />
      <path d="M50 116 h46 l-8 22 h-28Z" fill="#dc2626" /><ellipse cx="73" cy="116" rx="21" ry="5" fill="#fde68a" /><Worker x={30} y={146} /><Palm x={296} y={132} s={0.8} />
    </Scene>
  ),
  ironmine: () => <Mine sky={SKY.snow} rock="#78716c" dark="#44403c" ore="#b91c1c" />,
  coppermine: () => <Mine sky={SKY.day} rock="#7c8f82" dark="#3f5b52" ore="#f97316" />,
  goldmine: () => <Mine sky={SKY.dawn} rock="#6b5b73" dark="#3b2f4a" ore="#fde047" shine />,
  oilwell: () => (
    <Scene sky={SKY.dusk}>
      <Sun x={70} y={78} c="#fde68a" /><Ground c="#a16207" back="#b45309" />
      <path d="M170 126 L190 66 L210 126 M178 104 H202" stroke="#334155" strokeWidth="6" fill="none" /><rect x="214" y="100" width="42" height="26" rx="3" fill="#dc2626" />
      <g className="art-pump"><path d="M118 74 L244 58" stroke="#facc15" strokeWidth="9" strokeLinecap="round" /><path d="M124 58 Q100 72 116 98 L130 94 L134 68Z" fill="#eab308" /><rect x="236" y="50" width="18" height="20" fill="#475569" /></g>
      <path d="M116 92 V126" stroke="#e2e8f0" strokeWidth="2.500" /><rect x="106" y="112" width="20" height="16" fill="#64748b" /><Gear x={236} y={106} r={11} />
      <Barrel x={36} y={142} /><Barrel x={54} y={142} c="#0f172a" /><Barrel x={45} y={121} c="#dc2626" /><Worker x={286} y={142} />
    </Scene>
  ),
  oilrig: () => (
    <Scene sky={SKY.sea}>
      <Cloud x={50} y={30} /><Cloud x={276} y={46} s={0.8} /><Sea y={116} />
      <path d="M108 72 V136 M214 72 V136 M108 88 L214 126 M214 88 L108 126" stroke="#b45309" strokeWidth="7" /><rect x="88" y="66" width="146" height="14" fill="#facc15" /><rect x="100" y="44" width="42" height="22" fill="#f8fafc" /><path d="M106 50 h8 v8 h-8Z M120 50 h8 v8 h-8Z" fill="#0ea5e9" />
      <path d="M156 66 L174 8 L192 66 M162 46 H186 M167 28 H181 M162 46 L181 28 M186 46 L167 28" stroke="#dc2626" strokeWidth="4" fill="none" /><path d="M232 70 L272 42" stroke="#475569" strokeWidth="6" />
      <g className="art-flame"><path d="M272 42 Q258 26 274 8 Q276 20 284 24 Q290 36 272 42Z" fill="#f97316" /><path d="M273 40 Q267 30 275 20 Q283 32 273 40Z" fill="#fde047" /></g>
      <g className="art-bob"><path d="M20 126 H70 L62 142 H30Z" fill="#dc2626" /><rect x="34" y="114" width="20" height="12" fill="#f8fafc" /></g>
    </Scene>
  ),
  brickworks: () => (
    <Scene sky={SKY.dawn}>
      <Ground c="#57534e" back="#4d7c0f" /><Stack x={214} y={90} h={62} w={16} c="#9a3412" />
      <path d="M100 128 V86 Q158 42 238 86 V128Z" fill="#c2410c" /><path d="M100 98 h138 M100 110 h138 M108 86 h120" stroke="#7c2d12" strokeWidth="2" /><path d="M148 128 V104 Q168 84 188 104 V128Z" fill="#451a03" /><g className="art-glow"><path d="M154 128 V108 Q168 94 182 108 V128Z" fill="#fb923c" /><path d="M161 128 Q160 112 168 106 Q177 114 175 128Z" fill="#fde047" /></g>
      {[0, 1, 2, 3].flatMap((r) => Array.from({ length: 4 - (r > 2 ? 1 : 0) }, (_, i) => <rect key={`${r}${i}`} x={18 + i * 18 + (r % 2) * 5} y={134 - r * 10} width="17" height="9" fill={(r + i) % 2 ? "#ea580c" : "#dc4a1e"} stroke="#7c2d12" />))}
      <Worker x={268} y={144} c="#2563eb" />
    </Scene>
  ),
  steelmill: () => (
    <Scene sky={SKY.heat}>
      <Stack x={34} y={76} h={56} c="#334155" /><Stack x={64} y={76} h={44} c="#475569" /><path d="M14 132 V74 L54 58 V74 L94 58 V74 L134 58 V132Z" fill="#1e293b" /><path d="M26 86 h18 v12 h-18Z M58 86 h18 v12 h-18Z M90 86 h18 v12 h-18Z" fill="#fb923c" className="art-glow" />
      <rect y="130" width="320" height="30" fill="#292524" /><path d="M146 30 H312" stroke="#64748b" strokeWidth="8" /><path d="M214 32 V52 M244 32 V52" stroke="#94a3b8" strokeWidth="3" />
      <g className="art-pour"><path d="M198 52 H260 L250 96 H208Z" fill="#475569" /><ellipse cx="229" cy="53" rx="31" ry="7" fill="#fde047" /></g><path d="M208 72 Q188 74 186 132 H195 Q196 88 212 80Z" fill="#fb923c" className="art-glow" /><ellipse cx="190" cy="133" rx="32" ry="7" fill="#fde047" className="art-glow" />
      <g fill="#94a3b8"><rect x="244" y="138" width="62" height="6" /><rect x="252" y="130" width="54" height="6" fill="#cbd5e1" /><rect x="248" y="122" width="54" height="6" /></g>
      {[[180, 112], [202, 104], [172, 124], [212, 118]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#fef08a" className="art-blink" style={{ animationDelay: `${i * 0.4}s` }} />)}<Worker x={148} y={142} c="#94a3b8" hat="#e2e8f0" />
    </Scene>
  ),
  glassworks: () => (
    <Scene sky={["#164e63", "#a5f3fc"]}>
      <Ground c="#475569" back="#0f766e" /><Stack x={66} y={82} h={46} c="#0e7490" />
      <path d="M26 128 V92 Q84 44 142 92 V128Z" fill="#e2e8f0" /><path d="M36 92 Q84 54 132 92Z" fill="#67e8f9" /><path d="M84 66 V92 M60 74 V92 M108 74 V92" stroke="#e2e8f0" strokeWidth="3" /><circle cx="84" cy="112" r="14" fill="#7c2d12" /><circle cx="84" cy="112" r="10" fill="#fb923c" className="art-glow" />
      <path d="M96 112 L168 104" stroke="#94a3b8" strokeWidth="4" /><circle cx="178" cy="102" r="13" fill="#fdba74" opacity="0.9" className="art-glow" /><path d="M171 98 q4 -7 10 -5" stroke="#fff" strokeWidth="2.500" fill="none" />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${212 + i * 26} ${66 + i * 6})`}><path d="M0 0 L20 6 V66 L0 72Z" fill="#a5f3fc" opacity="0.85" stroke="#ecfeff" strokeWidth="2" /><path d="M4 14 L16 34 M4 28 L12 42" stroke="#fff" strokeWidth="2.500" /></g>)}
      <Worker x={166} y={144} c="#0ea5e9" />
    </Scene>
  ),
  cementworks: () => (
    <Scene sky={SKY.day}>
      <Cloud x={256} y={28} /><Ground c="#a8a29e" back="#78716c" />
      {[22, 56, 90].map((x, i) => <g key={x}><rect x={x} y={44} width="30" height="82" fill={i % 2 ? "#cbd5e1" : "#e2e8f0"} /><path d={`M${x} 44 q15 -18 30 0Z`} fill="#94a3b8" /><rect x={x + 21} y="44" width="9" height="82" fill="#64748b" opacity="0.4" /></g>)}<path d="M120 62 L156 92 V126" stroke="#475569" strokeWidth="9" fill="none" />
      <g><rect x="176" y="112" width="112" height="9" fill="#1e293b" /><path d="M260 82 h20 l12 18 v18 h-32Z" fill="#f97316" /><path d="M266 87 h12 l7 12 h-19Z" fill="#bae6fd" /><g transform="rotate(-10 216 90)"><ellipse cx="216" cy="92" rx="40" ry="23" fill="#f8fafc" /><path d="M192 74 Q204 92 192 110 M214 69 Q228 92 214 115 M236 73 Q247 92 236 110" stroke="#f97316" strokeWidth="6" fill="none" className="art-belt" strokeDasharray="14 5" /></g>{[196, 222, 274].map((x) => <g key={x}><circle cx={x} cy="126" r="11" fill="#0f172a" /><circle cx={x} cy="126" r="4.500" fill="#94a3b8" /></g>)}</g>
      <Worker x={150} y={146} />
    </Scene>
  ),
  buildersyard: () => (
    <Scene sky={SKY.day}>
      <Cloud x={60} y={26} /><Sun x={286} y={30} /><Ground c="#a16207" back="#65a30d" />
      <path d="M142 128 V74 H232 V128 M142 100 H232 M172 74 V128 M202 74 V128 M134 76 L187 42 L240 76 M187 42 V74" stroke="#d97706" strokeWidth="6" fill="none" strokeLinejoin="round" /><path d="M142 101 h30 v27 h-30Z" fill="#ea580c" /><path d="M142 110 h30 M142 119 h30 M152 101 v9 M162 110 v9 M152 119 v9" stroke="#fed7aa" strokeWidth="1.500" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={24 + i * 3} y={138 - i * 7} width="80" height="6" fill={i % 2 ? "#fbbf24" : "#d97706"} />)}
      {[[254, 118], [282, 118], [268, 92]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width="26" height="25" fill="#b45309" /><path d={`M${x} ${y} l26 25 M${x + 26} ${y} l-26 25`} stroke="#fcd34d" strokeWidth="2.500" /><rect x={x} y={y} width="26" height="25" fill="none" stroke="#fcd34d" strokeWidth="2.500" /></g>)}
      <Worker x={122} y={146} /><Worker x={218} y={146} c="#2563eb" hat="#fff" />
    </Scene>
  ),
};

/** Picture of a company at work. */
export const WorksArt = ({ kind, className = "" }: { kind: string; className?: string }) => {
  const draw = ART[kind] ?? ART.buildersyard;
  return <div className={`overflow-hidden [&>svg]:h-full [&>svg]:w-full ${className}`}>{draw()}</div>;
};

/** A free plot that waits for its first company. */
export const FreePlotArt = ({ water = false }: { water?: boolean }) => (
  <Scene sky={water ? SKY.sea : SKY.forest} className="h-full w-full">
    <Sun />{water ? <Sea y={100} /> : <><Ground c="#4d7c0f" back="#65a30d" y={112} /><Pine x={34} y={116} h={50} /><Pine x={290} y={118} h={60} /></>}
    <path d="M160 92 L226 120 L160 148 L94 120Z" fill="#fff" opacity="0.18" stroke="#fff" strokeWidth="3" strokeDasharray="9 7" /><path d="M160 106 v28 M146 120 h28" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
  </Scene>
);

/** The whole chain in one wide picture: mountain, factory, sea. */
export const IndustryBanner = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 960 240" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
    <defs><linearGradient id="ind-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e1b4b" /><stop offset="0.6" stopColor="#c2410c" /><stop offset="1" stopColor="#fdba74" /></linearGradient></defs>
    <rect width="960" height="240" fill="url(#ind-sky)" /><circle cx="640" cy="150" r="62" fill="#fed7aa" opacity="0.35" /><circle cx="640" cy="150" r="38" fill="#ffedd5" />
    <path d="M0 210 L120 70 L190 140 L270 50 L420 210Z" fill="#4c1d3d" /><path d="M270 50 L420 210 H310 L262 110Z" fill="#2e1029" /><path d="M270 50 L292 74 L276 84 L264 72 L252 80 L248 74Z" fill="#ffedd5" />
    <path d="M0 212 Q240 190 480 210 T960 204 V240 H0Z" fill="#1c1917" />
    <path d="M196 212 V182 Q216 162 236 182 V212Z" fill="#0c0a09" /><path d="M196 212 V181 M236 212 V181 M190 180 H242" stroke="#a16207" strokeWidth="6" /><circle cx="216" cy="192" r="8" fill="#fde047" className="art-glow" />
    <g transform="translate(430 70)"><Stack x={18} y={70} h={64} w={16} c="#292524" /><Stack x={50} y={70} h={48} w={14} c="#292524" /><path d="M0 142 V72 L46 50 V72 L92 50 V72 L138 50 V142Z" fill="#292524" />{[14, 50, 86].map((x) => <rect key={x} x={x} y="86" width="24" height="16" fill="#fb923c" className="art-glow" />)}<rect x="54" y="114" width="30" height="28" fill="#fde047" className="art-glow" /></g>
    <path d="M716 212 V70 M650 82 H800" stroke="#f59e0b" strokeWidth="8" /><path d="M716 70 L656 82 M716 70 L796 82" stroke="#fbbf24" strokeWidth="2.500" /><g className="art-lift"><path d="M668 84 V126" stroke="#fef3c7" strokeWidth="2" /><rect x="648" y="126" width="42" height="18" fill="#94a3b8" /></g>
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x={774 + i * 42} y={150 - (i % 3) * 26} width="36" height={62 + (i % 3) * 26} fill="#27272a" />{[0, 1, 2].map((k) => <rect key={k} x={781 + i * 42} y={160 - (i % 3) * 26 + k * 16} width="22" height="6" fill="#fde68a" opacity={(i + k) % 2 ? 0.9 : 0.35} />)}</g>)}
    <path d="M300 226 H960" stroke="#57534e" strokeWidth="3" />
    <g className="art-cart">{[340, 392].map((x) => <g key={x}><circle cx={x + 12} cy="203" r="8" fill="#fde047" /><circle cx={x + 25} cy="200" r="9" fill="#f97316" /><path d={`M${x} 204 h42 l-5 17 h-32Z`} fill="#64748b" /><circle cx={x + 11} cy="223" r="4" fill="#e2e8f0" /><circle cx={x + 31} cy="223" r="4" fill="#e2e8f0" /></g>)}</g>
  </svg>
);
