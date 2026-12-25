import { askFarm } from "@/game/farm/post";

export interface Found { name: string; handle: string }

/** The @word being written at the end of the text, without the @. null when there is none. */
export const openTag = (text: string): string | null => /(?:^|\s)@([\p{L}\p{N}_]{1,20})$/u.exec(text)?.[1] ?? null;
/** Puts the chosen resident in place of the word being written. */
export const putTag = (text: string, handle: string) => text.replace(/@[\p{L}\p{N}_]*$/u, `@${handle} `);
/** Splits a message into plain parts and calls. */
export const splitTags = (msg: string) => msg.split(/(@[a-z0-9_]{3,20})/gi).filter(Boolean);

export const findResidents = (session: string, text: string) =>
  askFarm<{ found: Found[] }>({ action: "chatfind", session, text }).then((r) => r?.found ?? []);
