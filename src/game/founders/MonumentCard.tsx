import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Gem, Loader2 } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { fetchFounders, type FoundersAnswer } from "@/game/exchange/api";
import { MonumentArt } from "./FounderArt";
import { HILLS, HILLS_NAME, isHill, type AnyMonument } from "./hills";
import { hillStrings } from "./hillStrings";
import { MONUMENTS, PARK_NAME } from "./monuments";
import { monumentStrings } from "./monumentStrings";
import { foundersStrings } from "./strings";

/** Expo Park or Expo Hills on the map: the whole place with its monuments, or one of them and whose name it carries. */
export default function MonumentCard({ id, hills, session, onPick, onNames, visit }: { /** How to get there, or that you are there. */ visit?: (hills: boolean) => ReactNode; id: AnyMonument | null; /** With no monument picked: the island, not the park. */ hills?: boolean; session: string | null; onPick: (id: AnyMonument | null, hills: boolean) => void; /** The names as they are now, for the map. */ onNames?: (d: FoundersAnswer) => void }) {
  const { language } = useLanguage();
  const t = monumentStrings(language);
  const th = hillStrings(language);
  const tf = foundersStrings(language);
  const onHills = id ? isHill(id) : !!hills;
  const place = onHills ? HILLS_NAME : PARK_NAME;
  const list: { id: AnyMonument }[] = onHills ? HILLS : MONUMENTS;
  const words = (m: AnyMonument) => (isHill(m) ? th.items[m] : t.items[m]);
  const [data, setData] = useState<FoundersAnswer | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    void fetchFounders(session).then((r) => {
      if (!live) return;
      if (!r.ok) return setFailed(true);
      setData(r.data);
      onNames?.(r.data);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);
  const of = (m: AnyMonument) => (isHill(m) ? data?.hills : data?.monuments)?.find((x) => x.id === m);

  if (!id)
    return (
      <div className="space-y-3">
        <div className="pr-8">
          <h2 className="font-display text-lg font-bold text-amber-100">{place}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{onHills ? th.text : t.text}</p>
        </div>
        <ul className={`grid gap-1.5 ${onHills ? "grid-cols-4" : "grid-cols-5"}`}>
          {list.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => onPick(m.id, onHills)} title={words(m.id)[0]} aria-label={words(m.id)[0]} className={`block w-full overflow-hidden rounded-lg border ${of(m.id)?.sold ? "border-amber-300" : "border-white/15"} hover:border-amber-200`}>
                <MonumentArt id={m.id} className="block aspect-square w-full" />
              </button>
            </li>
          ))}
        </ul>
        {(!onHills || !!data?.hills?.length) && (
          <Link to="/founders" className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-amber-400 px-3 text-sm font-semibold text-black hover:bg-amber-300">
            <Gem className="h-4 w-4" />
            {tf.toSets}
          </Link>
        )}
        {visit?.(onHills)}
      </div>
    );

  const it = of(id);
  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <MonumentArt id={id} className="h-40 w-28 shrink-0 rounded-lg" />
        <div className="min-w-0 pr-6">
          <button type="button" onClick={() => onPick(null, onHills)} className="text-xs text-amber-200/80 underline-offset-2 hover:underline">{place}</button>
          <h2 className="font-display text-lg font-bold text-amber-100">{words(id)[0]}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{words(id)[1]}</p>
        </div>
      </div>
      {!it ? (
        failed || data ? <p className="text-sm text-muted-foreground">{data ? (onHills ? th.soon : tf.notNow) : tf.failed}</p> : <Loader2 className="h-5 w-5 animate-spin text-amber-200" />
      ) : it.sold ? (
        <div>
          <p className="text-xs text-amber-200/80">{t.by}</p>
          <p className="mt-1 inline-flex max-w-full items-center gap-2 rounded-md border border-amber-300/40 bg-amber-300/10 px-3 py-2 font-serif text-base italic text-amber-100">
            {it.mine && <Check className="h-4 w-4 shrink-0 text-emerald-300" />}
            <bdi className="truncate">{it.name}</bdi>
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm">{it.held ? t.held : t.gets[1]}</p>
          <Link to={`/founders#${id}`} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-amber-400 px-3 text-sm font-semibold text-black hover:bg-amber-300">
            <Gem className="h-4 w-4" />
            {t.buy}
          </Link>
        </>
      )}
      {visit?.(onHills)}
    </div>
  );
}
