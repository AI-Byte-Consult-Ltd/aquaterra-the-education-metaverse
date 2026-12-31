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
