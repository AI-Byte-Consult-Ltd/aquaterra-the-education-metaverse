/** The faces of chapter 1 in the talk window: the Guest, Neda and NICS. Plain SVG, no files to load. */

export type Speaker = "guest" | "neda" | "nics";

const Lamp = ({ x, y, r, o = 1 }: { x: number; y: number; r: number; o?: number }) => (
  <g opacity={o}><circle cx={x} cy={y} r={r * 3.4} fill="#ffb84d" opacity=".13" /><circle cx={x} cy={y} r={r * 1.9} fill="#ffc766" opacity=".26" /><circle cx={x} cy={y} r={r} fill="#ffe9b0" /></g>
);

const Night = ({ id }: { id: string }) => (
  <>
    <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#13233f" /><stop offset=".62" stopColor="#24476a" /><stop offset=".63" stopColor="#12304a" /><stop offset="1" stopColor="#0b1d31" /></linearGradient>
    <rect width="160" height="160" fill={`url(#${id}-sky)`} />
    <Lamp x={18} y={92} r={2.6} o={0.8} /><Lamp x={39} y={86} r={1.9} o={0.6} /><Lamp x={142} y={90} r={2.4} o={0.7} /><Lamp x={125} y={84} r={1.7} o={0.55} />
    <path d="M10 112h22M26 122h16M128 110h20M118 124h22" stroke="#ffd98a" strokeWidth="1.2" opacity=".28" strokeLinecap="round" />
  </>
);

const Guest = () => (
  <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden>
    <defs>
      <linearGradient id="g-coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4f8a86" /><stop offset="1" stopColor="#244f55" /></linearGradient>
      <radialGradient id="g-face" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#efc39a" /><stop offset=".7" stopColor="#d49a6c" /><stop offset="1" stopColor="#b27650" /></radialGradient>
      <linearGradient id="g-turban" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#d9c8a6" /></linearGradient>
      <linearGradient id="g-beard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3226" /><stop offset="1" stopColor="#2b1c17" /></linearGradient>
    </defs>
    <Night id="g" />
    <path d="M14 160c2-32 22-46 44-50h44c22 4 42 18 44 50z" fill="url(#g-coat)" />
    <path d="M58 110l22 34 22-34-8-6H66z" fill="#f2e7cf" /><path d="M58 110l22 38-14 12H44c-2-20 4-40 14-50zM102 110l-22 38 14 12h22c2-20-4-40-14-50z" fill="#8a2140" /><path d="M58 110l22 38M102 110l-22 38" stroke="#d9a94e" strokeWidth="1.6" fill="none" />
    <path d="M62 92h36v20c-8 10-28 10-36 0z" fill="#b9805a" />
    <path d="M46 70c-6 0-7 14 1 18M114 70c6 0 7 14-1 18" fill="#cc9166" stroke="#a56a45" strokeWidth="1" />
    <path d="M48 62c0-22 64-22 64 0 0 34-12 58-32 58S48 96 48 62z" fill="url(#g-face)" />
    <path d="M48 78c1 28 14 46 32 46s31-18 32-46c-3 9-7 13-13 14-6-3-12-4-19-4s-13 1-19 4c-6-1-10-5-13-14z" fill="url(#g-beard)" />
    <path d="M54 100c4 8 9 14 15 18M106 100c-4 8-9 14-15 18M80 110v12M69 108c1 5 3 9 5 12M91 108c-1 5-3 9-5 12" stroke="#5b3d2c" strokeWidth="1" fill="none" strokeLinecap="round" opacity=".7" />
    <path d="M61 94c6-5 13-6 19-3 6-3 13-2 19 3-6 2-13 2-19 0-6 2-13 2-19 0z" fill="#33221b" /><path d="M71 98c6 4 13 4 18-1-3 7-15 8-18 1z" fill="#b4584a" /><path d="M71 98c6 4 13 4 18-1" stroke="#7a342c" strokeWidth="1" fill="none" strokeLinecap="round" />
    <path d="M57 66c5-4 11-4 16-1M87 64c5-4 12-3 16 1" stroke="#33221b" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M57 76c4-6 12-6 16 0-4 5-12 5-16 0zM87 76c4-6 12-6 16 0-4 5-12 5-16 0z" fill="#fffaf2" />
    <circle cx="65.5" cy="75.5" r="3.7" fill="#5a3c22" /><circle cx="95.5" cy="75.5" r="3.7" fill="#5a3c22" /><circle cx="65.5" cy="75.5" r="1.7" fill="#1e130c" /><circle cx="95.5" cy="75.5" r="1.7" fill="#1e130c" /><circle cx="67" cy="74" r="1.2" fill="#fff" /><circle cx="97" cy="74" r="1.2" fill="#fff" />
    <path d="M56 76c4-7 13-7 17 0M87 76c4-7 13-7 17 0" stroke="#3a2419" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    <path d="M80 76c-1 5-5 8-3 11 2 2 5 2 7 0" fill="none" stroke="#a96d48" strokeWidth="1.5" strokeLinecap="round" />
    <ellipse cx="58" cy="87" rx="5" ry="3" fill="#d9785a" opacity=".3" /><ellipse cx="102" cy="87" rx="5" ry="3" fill="#d9785a" opacity=".3" />
    <path d="M38 56C34 28 58 10 82 10s46 16 41 44c-5 9-14 6-22 4-16-4-30-4-44 1-8 3-16 4-19-3z" fill="url(#g-turban)" />
    <path d="M38 54c14-20 44-32 74-32M42 44c14-16 36-26 58-26M48 61c18-18 46-26 74-19M66 58c14-10 34-14 56-8M56 18c22 4 48 14 64 30" stroke="#bfa97f" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".85" />
    <path d="M112 54c10 8 8 22 14 36 2 6-8 8-11 2-4-12-2-26-9-34z" fill="#eadcbe" stroke="#bfa97f" strokeWidth="1.1" />
  </svg>
);

const Neda = () => (
  <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden>
    <defs>
      <radialGradient id="n-face" cx=".42" cy=".36" r=".8"><stop offset="0" stopColor="#fbdcc2" /><stop offset=".72" stopColor="#e8b592" /><stop offset="1" stopColor="#c98d6c" /></radialGradient>
      <linearGradient id="n-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7a4a38" /><stop offset="1" stopColor="#32201f" /></linearGradient>
      <linearGradient id="n-coat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3f5c98" /><stop offset="1" stopColor="#1d2c54" /></linearGradient>
    </defs>
    <Night id="n" />
    <path d="M40 76c-6-44 18-58 40-58s46 14 40 58c-2 20-6 30-10 38H50c-4-8-8-18-10-38z" fill="url(#n-hair)" />
    <path d="M16 160c2-30 20-42 42-46h44c22 4 40 16 42 46z" fill="url(#n-coat)" />
    <path d="M66 94h28v20c-6 8-22 8-28 0z" fill="#d69f7c" />
    <path d="M50 118c4-10 12-12 30-12s26 2 30 12c-4 12-16 18-30 18s-26-6-30-18z" fill="#e8a83c" /><path d="M54 120c12 8 40 8 52 0M58 112c10 5 34 5 44 0" stroke="#b97818" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M94 130l10 30H88l-2-26z" fill="#dc9930" />
    <path d="M52 66c0-24 56-24 56 0 0 26-10 46-28 46S52 92 52 66z" fill="url(#n-face)" />
    <path d="M50 70c-2-28 14-40 32-40 20 0 32 14 28 42-4-12-10-20-18-26-10 10-26 14-36 13-3 3-5 6-6 11z" fill="url(#n-hair)" />
    <path d="M58 40c8-8 24-12 38-4M52 54c4-10 12-18 24-20" stroke="#a86f54" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".7" />
    <path d="M60 66c4-3 10-3 13-1M87 65c4-2 9-2 13 1" stroke="#4a2c24" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M60 75c3-5 11-5 14 0-3 4-11 4-14 0zM86 75c3-5 11-5 14 0-3 4-11 4-14 0z" fill="#fff" />
    <circle cx="67.5" cy="75" r="3.4" fill="#3d6b5c" /><circle cx="93.5" cy="75" r="3.4" fill="#3d6b5c" /><circle cx="67.5" cy="75" r="1.6" fill="#15211d" /><circle cx="93.5" cy="75" r="1.6" fill="#15211d" /><circle cx="68.7" cy="73.7" r="1" fill="#fff" /><circle cx="94.7" cy="73.7" r="1" fill="#fff" />
    <path d="M59 75c3-6 12-6 15 0M86 75c3-6 12-6 15 0" stroke="#3a211c" strokeWidth="1.9" fill="none" strokeLinecap="round" />
    <path d="M80 76c0 5-4 8-2 11 1 1 4 1 5 0" stroke="#bd7f5e" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M71 97c4-2 7-2 9-1 3-1 6-1 9 0-3 5-14 6-18 1z" fill="#b8564c" /><path d="M71 97c6 1 12 1 18-1" stroke="#8a3a34" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    <ellipse cx="60" cy="87" rx="5.5" ry="3.4" fill="#ea8a72" opacity=".38" /><ellipse cx="100" cy="87" rx="5.5" ry="3.4" fill="#ea8a72" opacity=".38" />
    {[[113, 92, 8], [116, 104, 8.5], [115, 116, 8], [117, 128, 7.5], [115, 139, 6.5]].map(([x, y, r], i) => (
      <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * 0.82} fill={i % 2 ? "#5a372c" : "#6b4334"} /><path d={`M${x - r * 0.6} ${y - 2}q${r * 0.6} 5 ${r * 1.2} 0`} stroke="#3a221c" strokeWidth="1.2" fill="none" /></g>
    ))}
    <path d="M109 146h12l2 12h-16z" fill="#5a372c" /><rect x="108.5" y="143" width="13" height="4.5" rx="2" fill="#c13e4c" />
    <path d="M104 50l22 -8" stroke="#e2b04a" strokeWidth="3.4" strokeLinecap="round" /><path d="M124 43l5-2" stroke="#3b2a22" strokeWidth="3" strokeLinecap="round" />
    <circle cx="56" cy="142" r="2.6" fill="#f0c868" /><circle cx="56" cy="154" r="2.6" fill="#f0c868" />
  </svg>
);

const Nics = () => (
  <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden>
    <defs>
      <radialGradient id="i-orb" cx=".4" cy=".34" r=".75"><stop offset="0" stopColor="#f2ffff" /><stop offset=".35" stopColor="#8df0ff" /><stop offset=".75" stopColor="#2aa7d8" /><stop offset="1" stopColor="#12507f" /></radialGradient>
      <radialGradient id="i-halo"><stop offset="0" stopColor="#6fe9ff" stopOpacity=".6" /><stop offset="1" stopColor="#6fe9ff" stopOpacity="0" /></radialGradient>
    </defs>
    <Night id="i" />
    <circle cx="80" cy="74" r="66" fill="url(#i-halo)" />
    <g fill="none" stroke="#a9f3ff" strokeLinecap="round"><ellipse cx="80" cy="74" rx="54" ry="16" strokeWidth="1.8" opacity=".75" transform="rotate(-18 80 74)" /><ellipse cx="80" cy="74" rx="50" ry="13" strokeWidth="1.2" opacity=".5" transform="rotate(28 80 74)" /></g>
    <circle cx="80" cy="74" r="33" fill="url(#i-orb)" />
    <path d="M67 68v9M93 68v9" stroke="#0b3654" strokeWidth="6" strokeLinecap="round" /><path d="M72 88c5 4 11 4 16 0" stroke="#0b3654" strokeWidth="2.8" fill="none" strokeLinecap="round" />
    <circle cx="129" cy="57" r="3.2" fill="#e9ffff" /><circle cx="35" cy="94" r="2.6" fill="#e9ffff" />
    <path d="M58 160l10-46h24l10 46z" fill="#2b3b70" /><path d="M66 124h28M64 136h32M61 148h38" stroke="#8fc6ff" strokeWidth="1.3" opacity=".6" /><path d="M80 114v-8" stroke="#bfe4ff" strokeWidth="3" />
  </svg>
);

export const Portrait = ({ who }: { who: Speaker }) => (who === "guest" ? <Guest /> : who === "neda" ? <Neda /> : <Nics />);
