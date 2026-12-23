import { useState, type ReactNode } from "react";
import { Armchair, Check, Hand, Lamp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { RIBBONS, ribbonHex, setRibbon, type Lanterns, type Ribbon } from "./api";
import { signGuestbook } from "@/game/social/api";
import { socialStrings } from "@/game/social/strings";
import { markVisited } from "@/game/home/goals";
import { IDEA_BY, hasPier } from "./pier";
import type { Neighbour } from "./neighbours";
import { voteStrings } from "@/game/ideas/voteStrings";
import { lanternStrings } from "./strings";

/** The colours a home owner can tie on the lantern. */
export function RibbonPicker({ plotId, value, onSaved }: { plotId: number; value: Ribbon | null; onSaved: (l: Lanterns) => void }) {
  const { language } = useLanguage();
  const t = lanternStrings(language);
  const { session, signOut } = useAccount();
  const [busy, setBusy] = useState<Ribbon | null>(null);
  const pick = async (c: Ribbon) => {
    if (!session || busy || c === value) return;
    setBusy(c);
    const r = await setRibbon(session, plotId, c);
    setBusy(null);
    if (r.ok === true) {
      toast.success(t.saved);
      onSaved(r.data);
    } else {
      toast.error(t.errors[r.error]);
      if (r.error === "session") signOut();
    }
  };
  return (
    <div className="rounded-lg border border-amber-300/40 p-3">
      <p className="text-sm font-semibold">{t.ribbon}</p>
      <p className="text-xs text-muted-foreground">{t.ribbonText}</p>
      <div className="mt-2 grid grid-cols-8 gap-1">
        {RIBBONS.map((c) => (
          <button key={c} onClick={() => void pick(c)} disabled={!!busy} aria-label={t.colours[c]} title={t.colours[c]} aria-pressed={value === c} className="flex h-10 items-center justify-center">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full border-2 ${value === c ? "border-white" : "border-transparent"} ${busy === c ? "animate-pulse" : ""}`}
              style={{ background: ribbonHex(c) }}
            >
              {value === c && <Check className="h-4 w-4 text-black" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The card of a district's neighbours: its Lantern Pier where there is a shore, the ribbon of mine, and who lives here. */
export default function LanternCard({ district, list, ribbons, address, session, onVisit, onSaved, onSit, onSignIn, extra, story, blink }: {
  district: string; list: Neighbour[]; ribbons: Lanterns["ribbons"]; address: (plotId: number) => string; session: string | null;
  onVisit: (plotId: number) => void; onSaved: (l: Lanterns) => void; onSit: () => void; onSignIn: () => void;
  /** The current chapter of the story: a line under the count, its panel, and today's light for a neighbour while it is still there. */
  extra?: string; story?: ReactNode; blink?: { label: (name: string) => string; send: (plotId: number) => void; busy: boolean };
}) {
  const { language } = useLanguage();
  const t = lanternStrings(language);
  const [greeted, setGreeted] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState<number | null>(null);
  const pier = hasPier(district);
  const lit = list.reduce((a, x) => a + x.homes.length, 0);
  const own = list.find((x) => x.mine)?.homes ?? [];
  // hello is a signature in their guestbook: once a day per plot, the server decides (server/social/social.sql)
  const greet = async (plotId: number) => {
    if (!session) return onSignIn();
    setBusy(plotId);
    const r = await signGuestbook(session, plotId, "");
    setBusy(null);
    if (r.ok || r.error === "signed") {
      setGreeted((g) => new Set(g).add(plotId));
      markVisited();
    } else toast.error(socialStrings(language).errors[r.error]);
  };
  return (
    <div className="space-y-3">
      <div className="pr-6">
        <h2 className="font-display text-lg font-bold">{pier ? t.pier : t.neighbours(district)}</h2>
        {pier && <p className="text-sm text-muted-foreground">{t.pierText(district)}</p>}
        {pier && <p className="mt-1 text-xs text-amber-200">{voteStrings(language).by(IDEA_BY)}</p>}
      </div>
      {pier && <p className="text-sm font-semibold text-amber-200">{lit ? t.lit(lit) : t.none}{extra && <span className="block font-normal text-amber-100/80">{extra}</span>}</p>}
      {pier && story}
      {pier && (
        <button onClick={onSit} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-amber-300 px-3 text-sm font-semibold text-black hover:bg-amber-200">
          <Armchair className="h-4 w-4" />
          {t.sit}
        </button>
      )}
      {own.slice(0, 3).map((l) => <RibbonPicker key={l.plotId} plotId={l.plotId} value={ribbons.get(l.plotId) ?? null} onSaved={onSaved} />)}
      {pier && list.length > 0 && <h3 className="text-sm font-semibold">{t.neighbours(district)}</h3>}
      {!pier && !list.length && <p className="text-sm text-muted-foreground">{t.nobody}</p>}
      <ul className="space-y-1">
        {list.map((x) => {
          const first = x.homes[0];
          return (
            <li key={first.plotId} className="flex items-center gap-1 rounded-lg border border-border pe-1.5 hover:border-amber-300/60">
              <button onClick={() => onVisit(first.plotId)} className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 px-2.5 py-1.5 text-start text-sm">
                <span className="h-3 w-3 shrink-0 rounded-full border border-white/40" style={{ background: first.hex }} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <bdi className="truncate font-medium">{x.mine ? t.yours : x.name}</bdi>
                    {x.fresh && <span className="shrink-0 rounded-full bg-amber-300 px-2 py-0.5 text-[11px] font-semibold text-black">{t.fresh}</span>}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    <bdi>{address(first.plotId)}</bdi>
                    {x.homes.length > 1 && ` · ${t.homes(x.homes.length)}`}
                  </span>
                </span>
              </button>
              {!x.mine && blink && (
                <button onClick={() => blink.send(first.plotId)} disabled={blink.busy} aria-label={blink.label(x.name)} title={blink.label(x.name)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-amber-300/50 text-amber-200 hover:bg-amber-300/10 disabled:opacity-50">
                  <Lamp className="h-4 w-4" />
                </button>
              )}
              {!x.mine && (greeted.has(first.plotId) ? (
                <span className="flex shrink-0 items-center gap-1 px-2 text-xs text-emerald-300"><Check className="h-3.5 w-3.5" />{t.helloDone}</span>
              ) : (
                <button onClick={() => void greet(first.plotId)} disabled={busy !== null} className="flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-amber-300/50 px-2.5 text-xs font-semibold text-amber-100 hover:bg-amber-300/10 disabled:opacity-50">
                  {busy === first.plotId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Hand className="h-3.5 w-3.5" />}
                  {t.hello}
                </button>
              ))}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
