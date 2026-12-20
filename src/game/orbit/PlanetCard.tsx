/*
 * A Milky Way Marvels NFT up close: its picture and every attribute, read from its own metadata on IPFS
 * (Ebisu's Bay gateway first, then Pinata). PlanetPreview is the inline card, PlanetDialog the pop-up.
 */
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ipfsUrl, nextIpfs } from "./api";
import { useLanguage } from "@/i18n/LanguageContext";
import { uiStrings } from "@/game/ui/strings";

const FOLDER = "QmU84ZgnJiDwJ2cBXhabJjRnbLkpRfJYGq3HLAdjKdcN4W";
const GATEWAYS = ["https://ipfs.ebisusbay.com/ipfs/", "https://gateway.pinata.cloud/ipfs/"];
interface Meta { name: string; description: string; image: string | null; traits: [string, string][] }
const cache = new Map<string, Promise<Meta | null>>();

function planetMeta(tokenId: string): Promise<Meta | null> {
  let p = cache.get(tokenId);
  if (!p) {
    p = (async () => {
      for (const g of GATEWAYS) {
        try {
          const r = await fetch(`${g}${FOLDER}/${tokenId}`);
          if (!r.ok) continue;
          const m = await r.json();
          return {
            name: String(m.name ?? `#${tokenId}`), description: String(m.description ?? ""),
            image: typeof m.image === "string" ? m.image : null,
            traits: (Array.isArray(m.attributes) ? m.attributes : [])
              .filter((a: { trait_type?: unknown; value?: unknown }) => a?.trait_type && a.value != null && a.value !== "")
              .map((a: { trait_type: unknown; value: unknown }) => [String(a.trait_type), String(a.value)] as [string, string]),
          };
        } catch {
          /* next gateway */
        }
      }
      return null;
    })();
    cache.set(tokenId, p);
    void p.then((v) => v || cache.delete(tokenId));
  }
  return p;
}

export function PlanetPreview({ tokenId }: { tokenId: string }) {
  const [meta, setMeta] = useState<Meta | null | undefined>(undefined);
  const t = uiStrings(useLanguage().language).planet;
  useEffect(() => {
    let live = true;
    setMeta(undefined);
    void planetMeta(tokenId).then((m) => live && setMeta(m));
    return () => {
      live = false;
    };
  }, [tokenId]);
  if (meta === undefined) return <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" />{t.loading}</p>;
  if (meta === null) return <p className="text-xs text-muted-foreground">{t.none}</p>;
  return (
    <figure className="overflow-hidden rounded-xl border border-indigo-300/60 bg-gradient-to-b from-indigo-950 to-slate-950">
      {meta.image && <img src={ipfsUrl(meta.image) ?? ""} alt={meta.name} loading="lazy" className="aspect-square w-full object-cover" onError={(e) => nextIpfs(e.currentTarget, meta.image)} />}
      <figcaption className="space-y-2 p-3">
        <p className="font-semibold text-indigo-100">{meta.name}</p>
        {meta.traits.length > 0 && (
          <dl className="grid grid-cols-2 gap-1.5 text-xs">
            {meta.traits.map(([k, v]) => (
              <div key={k} className="rounded-md border border-indigo-300/30 bg-indigo-400/10 px-2 py-1">
                <dt className="text-[10px] uppercase tracking-wide text-indigo-300">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {meta.description && <p className="max-h-32 overflow-y-auto text-xs text-muted-foreground">{meta.description}</p>}
      </figcaption>
    </figure>
  );
}

export function PlanetDialog({ tokenId, onClose }: { tokenId: string | null; onClose: () => void }) {
  return (
    <Dialog open={tokenId != null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-md overflow-y-auto p-4">
        <DialogTitle className="text-base">Planet #{tokenId}</DialogTitle>
        {tokenId != null && <PlanetPreview tokenId={tokenId} />}
      </DialogContent>
    </Dialog>
  );
}
