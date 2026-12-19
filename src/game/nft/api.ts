/*
 * NFT Homes: the Crypto.com collection "The Metaverse Houses and Assets" in the world. A resident links their
 * Crypto.com NFT profile (a code in its bio), every copy they hold becomes a thing in the world: homes,
 * businesses and landmarks stand ready on a plot and earn TIDE, vehicles and boats park at home, decor stands
 * on a plot. n8n "[79 PUBLIC] AquaTerra NFT Homes" runs aquaterra_cdc() (server/nft/nft.sql).
 */
export const NFT_ENDPOINT = (import.meta.env.VITE_NFT_ENDPOINT as string | undefined) || "https://n8n.aibyteconsult.com/webhook/aquaterra-nft";

export const NFT_ERRORS = ["session", "username", "taken", "no_code", "not_linked", "too_many", "not_found", "nothing", "kind", "not_owner",
  "placed", "full", "site", "built", "forbidden", "treasury_empty", "action", "no_profile", "no_match", "cdc_down"] as const;
export type NftError = (typeof NFT_ERRORS)[number] | "network";
const KNOWN = new Set<string>(NFT_ERRORS);

export const NFT_KINDS = ["home", "business", "landmark", "vehicle", "boat", "decor", "keepsake"] as const;
export type NftKind = (typeof NFT_KINDS)[number];
/** Kinds that stand on a plot as a building. */
export const BUILDING_KINDS: readonly string[] = ["home", "business", "landmark"];

export interface NftAsset { id: string; name: string; copies: number; cover: string | null; video: string | null; kind: NftKind; guess: NftKind; rate: number; inWorld: number }
export interface NftOnMap { plotId: number; edition: string; asset: string; kind: NftKind; name: string; copies: number; index: number; cover: string | null; owner: string }
export interface NftOwned { edition: string; asset: string; index: number; name: string; kind: NftKind; copies: number; cover: string | null; video: string | null;
  plotId: number | null; rate: number; pending: number }
export interface NftPlot { id: number; address: string; district: string; built: boolean; nft: string | null }
export interface Nft {
  collections: { id: string; name: string; enabled: boolean; syncedAt: number | null; items: number; copies: number }[];
  assets: NftAsset[];
  map: NftOnMap[];
  rules: { home: number; business: number; landmark: number; uniqueMult: number; capDays: number; codeMinutes: number; decorPerPlot: number };
  admin: boolean;
  now: number;
  me: null | {
    name: string;
    username: string | null;
    code: { username: string; code: string; expires: number } | null;
    owned: NftOwned[];
    pending: number;
    plots: NftPlot[];
    log: { kind: string; what: string | null; tide: number; at: number }[];
  };
  claimed?: number;
  linked?: string;
  collected?: number;
}
export type NftResult = { ok: true; data: Nft; error?: undefined } | { ok: false; data?: undefined; error: NftError };

async function call(body: Record<string, unknown>): Promise<NftResult> {
  try {
    const res = await fetch(NFT_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as (Record<string, unknown> & { ok?: boolean; error?: string }) | null;
    if (!data || typeof data !== "object") return { ok: false, error: "network" };
    if (data.ok) return { ok: true, data: data as unknown as Nft };
    return { ok: false, error: KNOWN.has(String(data.error)) ? (data.error as NftError) : "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}

const s = (session?: string | null) => (session ? { session } : {});
export const fetchNft = (session?: string | null) => call({ action: "nft", ...s(session) });
export async function fetchNftMap(): Promise<NftOnMap[] | null> {
  try {
    const res = await fetch(NFT_ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify({ action: "nftmap" }) });
    const d = (await res.json().catch(() => null)) as { ok?: boolean; map?: NftOnMap[] } | null;
    return d?.ok && Array.isArray(d.map) ? d.map : null;
  } catch {
    return null;
  }
}
export const linkProfile = (session: string, username: string) => call({ action: "nftlink", session, username });
export const verifyProfile = (session: string) => call({ action: "nftverify", session });
export const refreshCopies = (session: string) => call({ action: "nftrefresh", session });
export const unlinkProfile = (session: string) => call({ action: "nftunlink", session });
export const placeNft = (session: string, edition: string, plotId: number) => call({ action: "nftplace", session, edition, plotId });
export const removeNft = (session: string, edition: string) => call({ action: "nftremove", session, edition });
export const collectNft = (session: string) => call({ action: "nftcollect", session });
export const setNftKind = (session: string, asset: string, kind: NftKind) => call({ action: "nftkind", session, asset, kind });

/** The public page of a copy on Crypto.com. */
export const cdcUrl = (asset: string, edition?: string) =>
  `https://crypto.com/nft/collection/f956c00b0ced8d061771050bb407476c?asset=${asset}${edition ? `&edition=${edition}` : ""}&detail-page=COLLECTION`;
