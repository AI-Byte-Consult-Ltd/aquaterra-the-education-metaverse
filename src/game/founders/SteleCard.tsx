import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Gem, Loader2, PenLine } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { fetchFounders, signArch, type FoundersAnswer } from "@/game/exchange/api";
import { exchangeStrings } from "@/game/exchange/strings";
import { SteleArt } from "./FounderArt";
import { namesOn, type SteleId } from "./steles";
import { foundersStrings } from "./strings";
import { forgetFounders } from "./useFounders";

/** A stele or the arch on the plaza: whose names are carved on it, and the way to add one. */
export default function SteleCard({ id, session, onNames }: { id: SteleId; session: string | null; /** The names as they are now, for the map. */ onNames?: (d: FoundersAnswer) => void }) {
  const { language } = useLanguage();
  const t = foundersStrings(language);
  const [data, setData] = useState<FoundersAnswer | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    void fetchFounders(session).then((r) => live && (r.ok ? setData(r.data) : setFailed(true)));
    return () => {
      live = false;
    };
  }, [session]);
  useEffect(() => {
    if (data) onNames?.(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  const names = data ? namesOn(id, data.people ?? [], data.friends ?? []) : [];
  const arch = id === "arch" ? data?.founders.arch : null;

  const carve = async (on: boolean) => {
    if (!session) return;
    setBusy(true);
    const r = await signArch(session, on);
    setBusy(false);
    if (!r.ok) return void toast.error(exchangeStrings(language).errors[r.error]);
    setData(r.data);
    forgetFounders();
    if (on) toast.success(t.thanks);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <SteleArt id={id} className="h-40 w-24 shrink-0 rounded-lg" />
        <div className="min-w-0 pr-6">
          <h2 className="font-display text-lg font-bold text-amber-100">{t.steles[id].name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t.steles[id].text}</p>
        </div>
      </div>
      {!data ? (
        failed ? <p className="text-sm text-muted-foreground">{t.failed}</p> : <Loader2 className="h-5 w-5 animate-spin text-amber-200" />
      ) : names.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.nobody}</p>
      ) : (
        <ol className="flex flex-wrap gap-1.5">
          {names.map((x) => (
            <li key={x.handle ?? x.name} className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-amber-300/40 bg-amber-300/10 px-2.5 py-1.5 font-serif text-sm italic text-amber-100">
              {id === "egypt" && !!x.n && <span className="font-mono text-xs not-italic text-amber-300">#{x.n}</span>}
              <bdi className="truncate">{x.name}</bdi>
            </li>
          ))}
        </ol>
      )}
      {arch === "hidden" && (
        <div className="space-y-2 rounded-lg border border-amber-300/40 p-3">
          <p className="text-sm">{t.archAsk}</p>
          <button disabled={busy} onClick={() => void carve(true)} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-amber-300 px-3 text-sm font-semibold text-black hover:bg-amber-200 disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenLine className="h-4 w-4" />}
            {t.archYes}
          </button>
        </div>
      )}
      {arch === "agreed" && (
        <button disabled={busy} onClick={() => void carve(false)} className="min-h-10 text-xs text-muted-foreground underline hover:text-foreground">{t.archNo}</button>
      )}
      {!arch && (
        <Link to="/founders" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-amber-400 px-3 text-sm font-semibold text-black hover:bg-amber-300">
          <Gem className="h-4 w-4" />
          {t.toSets}
        </Link>
      )}
    </div>
  );
}
