/** Colours of a Resident+ name, by the key the server stores (server/plus/plus.sql). Bright enough for the dark chat and map labels. */
export const NAME_COLORS = {
  gold: "#ffd34d", rose: "#ff9ecb", teal: "#4fdcff", blue: "#9db8ff", orange: "#ffa46b", lime: "#b9f27c", violet: "#d3a6ff",
} as const;
export type NameColor = keyof typeof NAME_COLORS;

/** undefined: the usual colour. */
export const nameColor = (key: string | null | undefined): string | undefined => (key && Object.keys(NAME_COLORS).includes(key) ? NAME_COLORS[key as NameColor] : undefined);
