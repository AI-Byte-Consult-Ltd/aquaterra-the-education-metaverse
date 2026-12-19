import { garageStrings } from "@/game/garage/strings";
import { seaStrings } from "@/game/sea/strings";
import { decorStrings } from "@/game/decor/strings";

const tg = garageStrings("en");
const ts = seaStrings("en");
const td = decorStrings("en");

/** Name and emoji of anything a resident owns: a vehicle, a boat or a decor piece. */
export const thingName = (k: string) => tg.vehicle[k] ?? ts.boats[k] ?? td.items[k] ?? k;
export const thingIcon = (k: string) => tg.emoji[k] ?? ts.boatIcon[k] ?? td.emoji[k] ?? "📦";
