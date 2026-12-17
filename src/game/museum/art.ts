/*
 * What hangs in the museum: every NFT of the Heritage collections that has a picture
 * (today the NICS AI Agents), and first of all the resident's own pieces: the AI companions
 * and the tower apartments they brought into the world. Only real tokens, nothing made up.
 */
import { fetchHeritageInfo, fetchHeritageMe, type ChainId, type HeritageInfo, type HeritageMe } from "@/game/heritage/api";

export interface Artwork {
  key: string;
  title: string;
  /** a line under the title: the domain of an agent, the type of an apartment */
  about: string | null;
  collection: string;
  chain: ChainId | null;
  tokenId: string;
  /** IPFS CID or ipfs:// URL of the picture */
  image: string;
  mine: boolean;
}

export function artFromInfo(info: HeritageInfo): Artwork[] {
  const out: Artwork[] = [];
  for (const c of info.collections) {
    for (const it of c.items ?? []) {
      if (!it.image) continue;
      out.push({ key: `${c.id}:${it.tokenId}`, title: it.title, about: it.about ?? null, collection: c.name, chain: c.chain, tokenId: it.tokenId, image: it.image, mine: false });
    }
  }
  // the same picture twice (a token listed twice) hangs once
  const seen = new Set<string>();
  return out.filter((a) => (seen.has(a.image) ? false : (seen.add(a.image), true)));
}

export function artFromMe(me: HeritageMe): Artwork[] {
  const out: Artwork[] = [];
  const agents = me.collections.find((c) => (c.items ?? []).some((i) => i.gives === "companion"));
  for (const c of me.companions ?? []) {
    if (!c.image) continue;
    out.push({ key: `companion:${c.token}`, title: c.name, about: c.domain, collection: agents?.name ?? "NICS AI Agents", chain: agents?.chain ?? null, tokenId: c.token, image: c.image, mine: true });
  }
  for (const a of me.apartments ?? []) {
    if (!a.image) continue;
    out.push({ key: `apt:${a.tower}:${a.tokenId}`, title: `${a.towerName} · ${a.number}`, about: `${a.type}, floor ${a.floor}`, collection: a.towerName, chain: "cronos", tokenId: String(a.tokenId), image: a.image, mine: true });
  }
  return out;
}

/** Own pieces first (near the entrance), then the collections; one picture once. */
export function mergeArt(mine: Artwork[], all: Artwork[]): Artwork[] {
  const own = new Set(mine.map((a) => a.image));
  return [...mine, ...all.filter((a) => !own.has(a.image))];
}

export async function loadArt(session: string | null): Promise<Artwork[]> {
  const [info, me] = await Promise.all([fetchHeritageInfo(), session ? fetchHeritageMe(session) : Promise.resolve(null)]);
  const all = info.ok ? artFromInfo(info.data) : me?.ok ? artFromInfo(me.data) : [];
  const mine = me?.ok ? artFromMe(me.data) : [];
  return mergeArt(mine, all);
}
