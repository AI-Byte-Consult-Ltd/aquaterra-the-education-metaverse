/**
 * Inside the plot window: the Crypto.com NFT building that stands here (picture, owner, copy) and,
 * on an empty plot of mine, my free NFT buildings to place in one tap.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { Plot } from "@/game/world/generator";
import { BUILDING_KINDS, placeNft, removeNft, type Nft, type NftResult } from "./api";
import { isPlayBuild } from "@/lib/storeBuild";
import { nftStrings } from "./strings";

const t = nftStrings("en");

export default function NftPlotPanel({ plot, nft, session, yours, hasBuilding, onChanged }: {
  plot: Plot;
  nft: Nft | null;
  session: string | null;
  yours: boolean;
  /** A resident building stands on the plot (then no NFT building can be placed). */
  hasBuilding: boolean;
  onChanged: () => Promise<void> | void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  // Google Play app: no Crypto.com NFT features (decision of 2026-12-13, see storeBuild.ts)
  if (!nft || isPlayBuild) return null;
  const here = nft.map.filter((m) => m.plotId === plot.id);
  const standing = here.find((m) => BUILDING_KINDS.includes(m.kind));
  const decor = here.filter((m) => m.kind === "decor");
  const me = nft.me;
  const free = (me?.owned ?? []).filter((o) => BUILDING_KINDS.includes(o.kind) && o.plotId === null);
  const canPlace = yours && !!session && !!me?.username && !standing && !hasBuilding && !plot.water;
  if (!standing && !decor.length && !(canPlace && free.length)) return null;

  const act = async (key: string, f: () => Promise<NftResult>, ok: string) => {
    if (!session) return;
    setBusy(key);
    const r = await f();
    setBusy(null);
    if (!r.ok) toast.error(t.errors[r.error] ?? t.errors.network);
    else toast.success(ok);
    await onChanged();
  };
  const mineHere = (edition: string) => !!me?.owned.some((o) => o.edition === edition);

  return (
    <section className="space-y-2 rounded-lg border border-amber-400/50 bg-gradient-to-br from-amber-400/10 to-fuchsia-500/10 p-3">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-200">
        <Sparkles className="h-4 w-4" />
        {t.plot.title}
      </h3>
      {standing && (
        <div className="flex gap-2.5">
          {standing.cover && <img src={standing.cover} alt="" className="h-20 w-20 shrink-0 rounded-md object-cover" loading="lazy" />}
          <div className="min-w-0 space-y-0.5 text-sm">
            <div className="font-semibold leading-snug">{standing.name}</div>
            <div className="text-xs text-muted-foreground">{t.kindEmoji[standing.kind]} {t.kinds[standing.kind]} · {t.copyOf(standing.index, standing.copies)}</div>
            <div className="text-xs text-muted-foreground">{mineHere(standing.edition) ? t.plot.yours : t.plot.by(standing.owner)}</div>
            {mineHere(standing.edition) && session && (
              <button
                disabled={!!busy}
                onClick={() => void act("rm", () => removeNft(session, standing.edition), t.toast.removed)}
                className="mt-1 rounded-md border border-border px-2.5 py-1 text-xs hover:border-primary disabled:opacity-50"
              >
                {busy === "rm" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : t.remove}
              </button>
            )}
          </div>
        </div>
      )}
      {decor.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {decor.map((d) => (
            <span key={d.edition} className="flex items-center gap-1 rounded-full border border-border bg-black/20 py-0.5 pl-0.5 pr-2 text-[11px]">
              {d.cover ? <img src={d.cover} alt="" className="h-5 w-5 rounded-full object-cover" loading="lazy" /> : "🪴"}
              {d.name.replace(/^\s*into the metaverse:\s*/i, "")}
            </span>
          ))}
        </div>
      )}
      {canPlace && free.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{t.plot.place}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {free.slice(0, 6).map((o) => (
              <button
                key={o.edition}
                disabled={!!busy}
                onClick={() => void act("p" + o.edition, () => placeNft(session as string, o.edition, plot.id), t.toast.placed)}
                className="flex items-center gap-1.5 rounded-md border border-amber-400/50 bg-amber-400/10 p-1.5 text-left text-xs hover:bg-amber-400/20 disabled:opacity-50"
              >
                {o.cover ? <img src={o.cover} alt="" className="h-9 w-9 shrink-0 rounded object-cover" loading="lazy" /> : <span>{t.kindEmoji[o.kind]}</span>}
                <span className="min-w-0">
                  <span className="line-clamp-2 font-semibold leading-tight">{busy === "p" + o.edition ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : o.name.replace(/^\s*into the metaverse:\s*/i, "")}</span>
                  <span className="block text-[10.5px] text-muted-foreground">{t.perDay(o.rate)}</span>
                </span>
              </button>
            ))}
          </div>
          {free.length > 6 && <Link to="/nft" className="text-xs underline">{t.plot.open}</Link>}
        </div>
      )}
    </section>
  );
}
