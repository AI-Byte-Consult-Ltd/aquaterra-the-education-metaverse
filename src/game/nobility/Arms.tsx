import { useId } from "react";

/** A coat of arms is five choices, so it is stored as keys and always drawn the same way. */
export const TINCTURES = { gold: "#f5c542", silver: "#e8eef7", blue: "#1f5fbf", red: "#c2333f", green: "#1f8a5b", black: "#1b2230", purple: "#6f3fa8", sea: "#1aa6a6" } as const;
export const FIELDS = ["plain", "pale", "fess", "bend", "chevron", "quarterly", "cross", "waves"] as const;
export const CHARGES = ["sun", "anchor", "fish", "wheat", "tower", "tree", "star", "ship"] as const;
export const RANKS = ["knight", "baronet", "baron", "viscount", "count", "marquis", "duke"] as const;
/** The tradition a title is written in. Same step, same price; the frame and the crest of the arms differ. */
export const TRADITIONS = ["europe", "china", "japan", "vietnam", "india", "ottoman", "arab", "java", "ethiopia"] as const;
export type Tradition = (typeof TRADITIONS)[number];
export type Tincture = keyof typeof TINCTURES;
export type Field = (typeof FIELDS)[number];
export type Charge = (typeof CHARGES)[number];
export type Rank = (typeof RANKS)[number];
export interface ArmsSpec { field: Field; a: Tincture; b: Tincture; charge: Charge; c: Tincture }

const ROUND = "M50 36a39 39 0 1 1 0 78 39 39 0 0 1 0-78Z";
const FRAME: Record<Tradition, string> = {
  europe: "M14 34h72v36c0 24-18 38-36 46C32 108 14 94 14 70Z",
  china: "M50 35c9-3 16 0 20 6 8 0 14 6 14 14 6 5 8 13 4 20 4 7 2 15-4 20 0 8-6 14-14 14-4 6-11 9-20 6-9 3-16 0-20-6-8 0-14-6-14-14-6-5-8-13-4-20-4-7-2-15 4-20 0-8 6-14 14-14 4-6 11-9 20-6Z",
  japan: ROUND,
  vietnam: "M50 33c9 7 14 13 17 21 6-3 12-4 18-3 2 27-8 53-35 65C23 104 13 78 15 51c6-1 12 0 18 3 3-8 8-14 17-21Z",
  india: "M50 33c5 8 11 10 18 11 2 6 7 9 15 11v53q0 7-7 7H24q-7 0-7-7V55c8-2 13-5 15-11 7-1 13-3 18-11Z",
  ottoman: "M50 33c8 9 35 20 35 42S58 108 50 117C42 108 15 97 15 75S42 42 50 33Z",
  arab: ROUND,
  java: "M50 32c5 14 33 30 33 56 0 12-6 20-12 27H29c-6-7-12-15-12-27C17 62 45 46 50 32Z",
  ethiopia: "M50 35c23 0 35 17 35 40s-12 40-35 40-35-17-35-40 12-40 35-40Z",
};

const pattern: Record<Field, JSX.Element | null> = {
  plain: null,
  pale: <path d="M50 30h40v90H50Z" />,
  fess: <path d="M10 62h80v24H10Z" />,
  bend: <path d="M10 26 30 26 92 100 92 124 78 124 10 44Z" />,
  chevron: <path d="M10 104 50 66 90 104V84L50 46 10 84Z" />,
  quarterly: <path d="M50 30h40v43H50ZM10 73h40v47H10Z" />,
  cross: <path d="M43 30h14v32h33v14H57v44H43V76H10V62h33Z" />,
  waves: <path d="M10 84q10-8 20 0t20 0 20 0 20 0v40H10Z" />,
};

/** Charges are drawn in a 40 by 40 box. */
const charge: Record<Charge, JSX.Element> = {
  sun: <g>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M18.4 9.5h3.2L20 1Z" transform={`rotate(${i * 30} 20 20)`} />)}<circle cx="20" cy="20" r="8.5" /></g>,
  star: <path d="m20 2 5.3 11.4 12.5 1.5-9.2 8.6 2.4 12.3L20 29.7 9 35.8l2.4-12.3-9.2-8.6 12.5-1.5Z" />,
  anchor: <path fillRule="evenodd" d="M20 2a5 5 0 0 1 2 9.6V14h6v4h-6v14.6c4.500-.8 8-3.800 9.300-7.600L28 26l5-8 5 8.400-3.200-.800C33.300 33 27 38 20 38S6.700 33 5.200 25.600L2 26.400 7 18l5 8-3.300-1c1.300 3.800 4.800 6.800 9.300 7.600V18h-6v-4h6v-2.400A5 5 0 0 1 20 2Zm0 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />,
  fish: <path fillRule="evenodd" d="M2 20C8 10 20 8 28 17l9-7c-2 6-2 14 0 20l-9-7C20 32 8 30 2 20Zm8.500-3.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600Z" />,
  wheat: <g><path d="M19 12h2v27h-2Z" /><path d="M20 1c3 3 3 7 0 10-3-3-3-7 0-10Z" />{[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${i * 7})`}><path d="M21 17c0-5 3-8 8-8 0 5-3 8-8 8Z" /><path d="M19 17c0-5-3-8-8-8 0 5 3 8 8 8Z" /></g>)}</g>,
  tower: <path fillRule="evenodd" d="M8 3h5v4h4V3h6v4h4V3h5v11l-3 3v16h3v5H8v-5h3V17l-3-3Zm9 35v-7a3 3 0 0 1 6 0v7Zm1-19v6h4v-6Z" />,
  tree: <path d="M17.500 39v-9.500A9 9 0 0 1 7 18.500 8 8 0 0 1 12 6a9 9 0 0 1 16 0 8 8 0 0 1 5 12.500 9 9 0 0 1-10.500 11V39Z" />,
  ship: <path d="M19 2v4c7 3 11 9 12 17H19v3h18c-1 6-4 10-8 12H11c-4-2-7-6-8-12h14v-3H7c5-4 8-10 9-19l1-2Z" />,
};

const PEARLS: Record<Rank, number> = { knight: 0, baronet: 3, baron: 4, viscount: 5, count: 7, marquis: 7, duke: 5 };

/** A coronet for the rank: pearls on a circlet for the lower ranks, leaves for the upper ones. */
function Coronet({ rank }: { rank: Rank }) {
  const n = PEARLS[rank];
  if (!n) return <path d="M50 8 53 16h9l-7 5 3 9-8-5-8 5 3-9-7-5h9Z" fill="#dfe6f0" stroke="#8b98ad" strokeWidth=".8" />;
  const leaf = (i: number) => rank === "duke" || (rank === "marquis" && i % 2 === 0);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = 30 + (40 / (n - 1)) * i;
        const up = rank === "count" ? 6 : 3;
        return leaf(i) ? (
          <path key={i} d={`M${x} 6c3 3 3 5 1.500 7 3-1 4.500 1 3 3.500L${x + 1.500} 20h-3L${x - 4.500} 16.500c-1.500-2.500 0-4.500 3-3.500C${x - 3} 11 ${x - 3} 9 ${x} 6Z`} fill="#f5c542" />
        ) : (
          <g key={i}><path d={`M${x - 1} 20V${15 - up / 2}h2V20Z`} fill="#f5c542" /><circle cx={x} cy={14 - up / 2} r="2.700" fill="#f3f6fb" /></g>
        );
      })}
      <path d="M27 19q23 5 46 0l-1.500 8q-21.500 4-43 0Z" fill="#f5c542" />
      {[35, 45, 55, 65].map((x, i) => <circle key={x} cx={x} cy={24 - (i === 0 || i === 3 ? 0.700 : 0)} r="1.700" fill={i % 2 ? "#1f5fbf" : "#c2333f"} />)}
    </g>
  );
}

/** One piece of the crest, standing on (50, 34) and pointing up. The step of the title is the number of pieces. */
const PIECE: Record<Exclude<Tradition, "europe">, JSX.Element> = {
  china: <g><path d="M49.400 34V16h1.200v18Z" fill="#f5c542" /><circle cx="50" cy="14" r="3.400" fill="#e2483d" stroke="#f5c542" strokeWidth=".8" /></g>,
  japan: <path d="M50 34c-3-7-3-14 0-22 3 8 3 15 0 22Z" fill="#f3f6fb" stroke="#f5c542" strokeWidth=".9" />,
  vietnam: <path d="M50 34c-6-7-5-14 0-22 5 8 6 15 0 22Z" fill="#f28fb5" stroke="#fbe3ec" strokeWidth=".8" />,
  india: <g><path d="M50 34c-4-7-4-11 0-17 4 6 4 10 0 17Z" fill="#1f8a5b" stroke="#f5c542" strokeWidth="1" /><circle cx="50" cy="13.500" r="2.200" fill="#f3f6fb" /></g>,
  ottoman: <path d="M50 34c-4-5-5-11-3.500-20l2 5L50 11l1.500 8 2-5C55 23 54 29 50 34Z" fill="#c2333f" stroke="#f5c542" strokeWidth=".8" />,
  arab: <path d="M49.300 34V10l8 4-6.500 4v16Z" fill="#f5c542" />,
  java: <path d="M50 34c-5-6 1-10-2-15 0-4 2-6 3-9 0 5 4 8 3 13 0 5-1 8-4 11Z" fill="#f5c542" stroke="#8a4b12" strokeWidth=".7" />,
  ethiopia: <path d="M50 34c-2.500-8-2.500-15 0-23 2.500 8 2.500 15 0 23Z" fill="#c98a3a" stroke="#f0cf95" strokeWidth=".8" />,
};

function Crest({ rank, tradition }: { rank: Rank; tradition: Tradition }) {
  if (tradition === "europe") return <Coronet rank={rank} />;
  const n = RANKS.indexOf(rank) + 1;
  return <g>{Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${(i - (n - 1) / 2) * 13} 50 48)`}>{PIECE[tradition]}</g>)}</g>;
}

export function Arms({ arms, rank, tradition = "europe", className = "h-24" }: { arms: ArmsSpec; rank?: Rank; tradition?: Tradition; className?: string }) {
  const id = useId();
  const frame = FRAME[tradition];
  return (
    <svg viewBox="8 2 84 118" className={className} role="img" aria-hidden>
      <clipPath id={id}><path d={frame} /></clipPath>
      {rank && <Crest rank={rank} tradition={tradition} />}
      <g clipPath={`url(#${id})`}>
        <path d="M0 0h100v130H0Z" fill={TINCTURES[arms.a]} />
        <g fill={TINCTURES[arms.b]}>{pattern[arms.field]}</g>
        <g transform="translate(28.500 50) scale(1.075)" fill={TINCTURES[arms.c]} stroke="#0b1220" strokeOpacity=".45" strokeWidth=".8">{charge[arms.charge]}</g>
        <path d="M50 30h40v90H50Z" fill="#000" opacity=".08" />
      </g>
      <path d={frame} fill="none" stroke="#f5c542" strokeWidth="2.500" />
    </svg>
  );
}
