/** The five scenes of the first day: who speaks and what is seen. The words are in strings.ts, line by line. */
import shore from "@/assets/story/shore.webp";
import cafe from "@/assets/story/cafe.webp";
import lift from "@/assets/story/lift.webp";
import room from "@/assets/story/room.webp";
import type { Fx, Hero, Speaker } from "./api";

export interface Beat {
  /** "me": the words are the button of the resident, under the line before. */
  who: Speaker | "me" | null;
  look?: number;
  fx?: Fx;
  /** Only for residents who lived here before the chapter. */
  veteran?: boolean;
  /** Who is in the room from this line on. */
  cast?: Hero[];
}
export interface SceneArt { src: string; look: number; beats: Beat[] }

const six: Hero[] = ["marisol", "amara", "tessa", "lin", "nils", "ari"];

export const SCENES: SceneArt[] = [
  {
    src: shore, look: 12,
    beats: [
      { who: "nics", veteran: true, look: 78 }, { who: "nics" }, { who: "nics", look: 78 }, { who: "me" }, { who: "nics" },
      { who: null, look: 10, fx: "silence" }, { who: "nics" },
    ],
  },
  {
    src: cafe, look: 12,
    beats: [
      { who: null }, { who: "marisol" }, { who: "nils" }, { who: "marisol" }, { who: "lin", look: 22 }, { who: "nils" }, { who: "lin" },
      { who: null, look: 100, fx: "note" }, { who: "piano" },
    ],
  },
  {
    src: lift, look: 45,
    beats: [
      { who: "tessa" }, { who: "nics" }, { who: "tessa", look: 92 }, { who: "nics" }, { who: "tessa" }, { who: "nics" }, { who: "me", fx: "lift" },
    ],
  },
  {
    src: room, look: 45,
    beats: [
      { who: null }, { who: "amara", look: 20, cast: ["amara"] }, { who: "nils", look: 85, cast: ["amara", "nils"] },
      { who: "tessa", look: 15, cast: ["amara", "nils", "tessa"] }, { who: "marisol", look: 10, cast: six }, { who: "ari", look: 65 },
      { who: null, look: 50, cast: [...six, "samir"] }, { who: "samir" }, { who: "lin", look: 90 }, { who: "samir", look: 50 },
    ],
  },
  {
    src: room, look: 50,
    beats: [
      { who: null }, { who: "marisol" }, { who: "nils" }, { who: "marisol" }, { who: "nils" }, { who: "marisol" }, { who: "nics" }, { who: "amara" },
    ],
  },
];
