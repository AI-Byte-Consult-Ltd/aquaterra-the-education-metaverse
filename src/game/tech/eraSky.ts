/** The sky behind the pictures of an era, by era id. */
const SKY: Record<number, [string, string]> = {
  6: ["#e8d3ad", "#fbf3e2"], 7: ["#ffc0a3", "#fff0e6"], 1: ["#ffc98f", "#fff3e0"], 2: ["#ffe08a", "#fff8dc"],
  3: ["#86e3ee", "#e4fafd"], 4: ["#a9b6ff", "#edf0ff"], 5: ["#cdb2ff", "#f4edff"],
};
export const eraSky = (era: number) => {
  const [a, b] = SKY[era] ?? ["#8fe3b4", "#e6faee"];
  return `linear-gradient(180deg, ${a}, ${b})`;
};
