import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Crown, Handshake, Loader2, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Choice } from "@/components/Choice";
import AvatarPreview from "@/game/residents/AvatarPreview";
import { useNobles } from "@/game/nobility/hooks";
import { NobleMark } from "@/game/nobility/NobleMark";
import { FounderBadge, GOLD_FRAME } from "@/game/founders/FounderBadge";
import { MistBadge } from "@/game/projects/MistBadge";
import { DefenderBadge } from "@/game/storm/DefenderBadge";
import { framed, tierOf, useFounders } from "@/game/founders/useFounders";
import { numberOf } from "@/game/hundred/state";
import { hundredStrings } from "@/game/hundred/strings";
import { careerStrings } from "@/game/career/strings";
import { agencyStrings } from "@/game/agency/strings";
import { fetchMine, type AssetKind } from "@/game/agency/api";
import { bankStrings } from "@/game/bank/strings";
import { btnMain, btnSoft } from "@/game/bank/ui";
import { plotPath } from "@/game/build/plotPath";
import { stateLocale } from "@/game/state/strings";
import { dutyOf, fetchResident, makeDeal, netOf, type CardAsset, type DealsView, type PeopleError, type ResidentInfo } from "./api";
import { peopleStrings } from "./strings";

export const KIND_ICON: Record<AssetKind, string> = { plot: "🏡", road: "🛣️", apartment: "🏢", planet: "🪐", companion: "🤖" };
type Mode = "buy" | "sell" | "swap";
const key = (a: { kind: string; ref: string }) => `${a.kind}:${a.ref}`;

/** Every word for a refused step: shared with the agency, and the few that only offers have. */
export function usePeopleFail() {
  const { language } = useLanguage();
  const t = peopleStrings(language);
  const ta = agencyStrings(language);
  const { signOut } = useAccount();
  return useCallback((e: PeopleError) => {
    if (e === "session") return void signOut();
    toast.error(e === "theirs_busy" ? t.theirsBusy : e === "theirs_limit" ? t.theirsLimit : e === "gone" ? t.gone : ta.errors[e]);
  }, [signOut, t, ta]);
}

/** Who this resident is and what they own, with the way to make them an offer. Opens over any page. plotId: straight to the offer for that plot. */
export default function ResidentCard({ handle, plotId, session, onClose }: { handle: string; plotId?: number; session: string; onClose: () => void }) {
  const { language } = useLanguage();
  const t = peopleStrings(language);
  const tc = careerStrings(language);
  const fail = usePeopleFail();
  const [data, setData] = useState<(DealsView & { resident: ResidentInfo }) | null>(null);
  const [mine, setMine] = useState<CardAsset[] | null>(null);
  const [offer, setOffer] = useState<{ mode: Mode; want: string } | null>(null);
  const nobles = useNobles(session);
  const founders = useFounders(session);

  useEffect(() => {
    let stop = false;
    void fetchResident(session, handle).then((r) => {
      if (stop) return;
      if (r.ok) {
        setData(r.data);
        if (plotId === undefined) return;
        const plot = r.data.resident.assets.find((a) => a.kind === "plot" && a.ref === String(plotId));
        if (plot && !plot.busy) setOffer({ mode: "buy", want: key(plot) });
        else toast.info(plot ? t.busy : t.gone);
      } else {
        fail(r.error);
        onClose();
      }
    });
    return () => {
      stop = true;
    };
    // a card is loaded once for a resident
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, handle]);

  const r = data?.resident;
  const rankKey = r?.rank ? Object.keys(tc.ranks)[r.rank - 1] : null;
  const office = r?.office ? (bankStrings(language).offices as Record<string, string>)[r.office] : null;
  const noble = nobles.find((x) => x.handle === r?.handle);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[88dvh] w-[calc(100%-1.5rem)] max-w-md gap-3 overflow-y-auto rounded-2xl border-cyan-300/30 bg-card p-4">
        {!r || !data ? (
          <>
            <DialogTitle className="sr-only">@{handle}</DialogTitle>
            <DialogDescription className="sr-only">{t.owns}</DialogDescription>
            <Loader2 className="mx-auto my-16 h-6 w-6 animate-spin text-muted-foreground" />
          </>
        ) : offer ? (
          <OfferForm resident={r} mine={mine} setMine={setMine} view={data} session={session} start={offer} onBack={() => setOffer(null)} onDone={onClose} fail={fail} />
        ) : (
          <>
            <div className="flex items-center gap-3 pe-6">
              <AvatarPreview avatar={{ style: r.style ?? "drop", hue: r.hue ?? 190 }} size={84} rank={r.rank ?? 0} className={`m-1 shrink-0 rounded-xl bg-gradient-to-b from-sky-400/20 to-emerald-400/10 ${framed(founders, r.handle) ? GOLD_FRAME : ""}`} />
              <div className="min-w-0 flex-1 space-y-1">
                <DialogTitle className="flex items-center gap-1.5 font-display text-lg font-bold leading-tight">
                  {r.founder && <Crown className="h-4 w-4 shrink-0 text-amber-300" />}
                  <span className="min-w-0 break-words" style={r.color ? { color: r.color } : undefined}>{r.name}</span>
                </DialogTitle>
                <DialogDescription className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                  <span className="text-cyan-300/90">@{r.handle}</span>
                  {r.online !== null && (
                    <span className={`inline-flex items-center gap-1 ${r.online ? "text-emerald-300" : "text-muted-foreground"}`}>
                      <span className={`h-2 w-2 rounded-full ${r.online ? "bg-emerald-400" : "bg-muted-foreground/50"}`} />{r.online ? t.online : t.away}
                    </span>
                  )}
                </DialogDescription>
                <p className="flex flex-wrap items-center gap-1.5 text-xs">
                  {rankKey && <span className="rounded-full border border-cyan-300/40 bg-cyan-300/10 px-2 py-0.5 text-cyan-100">{tc.rankName(rankKey)}</span>}
                  {office && <span className="rounded-full border border-amber-300/50 bg-amber-300/10 px-2 py-0.5 text-amber-100">{office}</span>}
                  <FounderBadge tier={tierOf(founders, r.handle)} />
                  {numberOf(founders?.hundred, r.handle) > 0 && <span className="rounded-full border border-amber-300/60 bg-amber-300/15 px-2 py-0.5 font-semibold text-amber-200">{hundredStrings(language).title} · #{numberOf(founders?.hundred, r.handle)}</span>}
                  <DefenderBadge storms={r.stormsDefended} />
                  <MistBadge on={r.mistLifter} />
                </p>
                {noble && <NobleMark noble={noble} />}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl border border-border bg-background/40 p-2"><p className="font-display text-lg font-bold text-amber-200">{r.worth.toLocaleString("en")}</p><p className="text-[11px] text-muted-foreground">{t.worth}</p></div>
              <div className="rounded-xl border border-border bg-background/40 p-2"><p className="font-display text-lg font-bold text-cyan-200">{r.tide.toLocaleString("en")}</p><p className="text-[11px] text-muted-foreground">{t.wallet}</p></div>
            </div>
            <p className="text-xs text-muted-foreground">
              {[r.district, r.companion ? `🤖 ${r.companion}` : null, r.since ? t.since(new Date(r.since).toLocaleDateString(stateLocale(language), { year: "numeric", month: "long", day: "numeric" })) : null].filter(Boolean).join(" · ")}
            </p>
            <h3 className="text-sm font-semibold">{t.owns}{r.assets.length > 0 && ` · ${r.assets.length}`}</h3>
            {r.assets.length === 0 ? <p className="text-sm text-muted-foreground">{t.ownsNothing}</p> : (
              <ul className="max-h-56 space-y-1 overflow-y-auto pe-1">
                {r.assets.map((a) => (
                  <li key={key(a)} className="flex items-center gap-2 rounded-lg border border-border/70 bg-background/40 px-2.5 py-1.5 text-sm">
                    <span aria-hidden>{KIND_ICON[a.kind]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{a.title}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">{a.price ? <span className="text-amber-200">{t.forSale(a.price)}</span> : a.busy ? t.busy : a.place}</span>
                    </span>
                    {a.kind === "plot" && <Link to={plotPath({ id: Number(a.ref), address: a.title })} onClick={onClose} aria-label={a.title} className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><MapPin className="h-4 w-4" /></Link>}
                    {!r.mine && !a.busy && <button type="button" aria-label={`${t.offer}: ${a.title}`} title={t.offer} onClick={() => setOffer({ mode: "buy", want: key(a) })} className="rounded-md border border-amber-300/50 p-2 text-amber-200 hover:bg-amber-300/15"><Handshake className="h-4 w-4" /></button>}
                  </li>
                ))}
              </ul>
            )}
            {!r.mine && (
              <button type="button" className={`${btnMain} h-11 w-full`} onClick={() => setOffer({ mode: r.assets.some((a) => !a.busy) ? "buy" : "sell", want: "" })}>
                <Handshake className="h-4 w-4" />{t.offer}
              </button>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function OfferForm({ resident, mine, setMine, view, session, start, onBack, onDone, fail }: {
  resident: ResidentInfo; mine: CardAsset[] | null; setMine: (a: CardAsset[]) => void; view: DealsView; session: string;
  start: { mode: Mode; want: string }; onBack: () => void; onDone: () => void; fail: (e: PeopleError) => void;
}) {
  const { language } = useLanguage();
  const t = peopleStrings(language);
  const ta = agencyStrings(language);
  const { refresh } = useEconomy();
  const [mode, setMode] = useState<Mode>(start.mode);
  const theirs = useMemo(() => resident.assets.filter((a) => !a.busy), [resident]);
  const [want, setWant] = useState(start.want || (theirs[0] ? key(theirs[0]) : ""));
  const [give, setGive] = useState("");
  const [tide, setTide] = useState("");
  const [top, setTop] = useState<"none" | "me" | "they">("none");
  const [busy, setBusy] = useState(false);

  // my own property, read once when the form opens
  useEffect(() => {
    if (mine) return;
    void fetchMine(session).then((r) => r.ok && setMine((r.data.assets ?? []).flatMap((a) => (a.kind === "decor" ? [] : [{ kind: a.kind, ref: a.ref, title: a.title, place: a.place, value: a.value, busy: !!a.block, price: null }]))));
  }, [mine, session, setMine]);
  const own = (mine ?? []).filter((a) => !a.busy);
  const giveKey = give || (own[0] ? key(own[0]) : "");
  const wanted = mode === "sell" ? undefined : theirs.find((a) => key(a) === want);
  const given = mode === "buy" ? undefined : own.find((a) => key(a) === giveKey);

  const sum = Number(tide || 0);
  const giveTide = mode === "buy" || (mode === "swap" && top === "me") ? sum : 0;
  const wantTide = mode === "sell" || (mode === "swap" && top === "they") ? sum : 0;
  // a swap pays the duty of the registry price, a purchase that of the price
  const duty = wanted ? dutyOf(wanted.kind, mode === "swap" ? wanted.value ?? 0 : giveTide, view.laws) : 0;
  const total = giveTide + duty;
  const needTide = mode !== "swap" || top !== "none";
  const ready = (mode === "sell" || !!wanted) && (mode === "buy" || !!given) && (!needTide || sum > 0) && total <= view.free;

  const send = async () => {
    setBusy(true);
    const r = await makeDeal(session, {
      handle: resident.handle,
      ...(given ? { giveKind: given.kind, giveRef: given.ref } : {}), giveTide,
      ...(wanted ? { wantKind: wanted.kind, wantRef: wanted.ref } : {}), wantTide,
    });
    setBusy(false);
    if (!r.ok) return fail(r.error);
    toast.success(t.sent(resident.name));
    void refresh();
    onDone();
  };

  const pick = (label: string, list: CardAsset[], value: string, set: (v: string) => void) => (
    <label className="block space-y-1 text-sm">
      <span className="text-xs text-muted-foreground">{label}</span>
      <Choice aria-label={label} value={value} onChange={(e) => set(e.target.value)} className="h-11 w-full rounded-md border border-border bg-background px-3 text-start">
        {list.map((a) => <option key={key(a)} value={key(a)} data-note={ta.kind[a.kind]}>{`${KIND_ICON[a.kind]} ${a.title}`}</option>)}
      </Choice>
    </label>
  );
  const tab = (m: Mode, text: string) => (
    <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}
      className={`h-10 flex-1 rounded-md text-sm font-semibold ${mode === m ? "bg-amber-300 text-black" : "text-muted-foreground hover:text-foreground"}`}>{text}</button>
  );

  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (ready && !busy) void send(); }}>
      <div className="flex items-center gap-2 pe-6">
        <button type="button" onClick={onBack} aria-label={ta.close} className="-ms-1 rounded-md p-2 hover:bg-muted"><ArrowLeft className="h-4 w-4 rtl:rotate-180" /></button>
        <DialogTitle className="min-w-0 truncate font-display text-lg font-bold">{t.offer}</DialogTitle>
      </div>
      <DialogDescription className="text-sm">{resident.name} <span className="text-cyan-300/90">@{resident.handle}</span></DialogDescription>
      <div className="flex gap-1 rounded-lg border border-border p-1">{tab("buy", t.buy)}{tab("sell", t.sell)}{tab("swap", t.swap)}</div>
      {mode !== "sell" && (theirs.length ? pick(t.iWant, theirs, want, setWant) : <p className="text-sm text-muted-foreground">{t.nothingTheirs}</p>)}
      {mode !== "buy" && (own.length ? pick(t.iGive, own, giveKey, setGive) : mine ? <p className="text-sm text-muted-foreground">{t.nothingMine}</p> : <Loader2 className="h-4 w-4 animate-spin" />)}
      {mode === "swap" && (
        <div className="flex flex-wrap gap-1.5">
          {([["none", t.noTide], ["me", t.iAdd], ["they", t.theyAdd]] as const).map(([v, text]) => (
            <button key={v} type="button" aria-pressed={top === v} onClick={() => setTop(v)}
              className={`min-h-9 rounded-full border px-3 text-xs ${top === v ? "border-amber-300 bg-amber-300/15 text-amber-100" : "border-border text-muted-foreground"}`}>{text}</button>
          ))}
        </div>
      )}
      {needTide && (
        <label className="block space-y-1 text-sm">
          <span className="text-xs text-muted-foreground">{t.myPrice}</span>
          <input inputMode="numeric" value={tide} placeholder={wanted?.price ? String(wanted.price) : undefined}
            onChange={(e) => setTide(e.target.value.replace(/[^0-9]/g, "").replace(/^0+/, "").slice(0, 9))}
            className="h-11 w-full rounded-md border border-border bg-background px-3 text-base" />
        </label>
      )}
      <div className="space-y-1 text-xs text-muted-foreground">
        {needTide && sum > 0 && <p className="text-sm font-medium text-amber-100">{giveTide > 0 ? t.theyGet(netOf(sum, view.laws)) : t.youGet(netOf(sum, view.laws))}</p>}
        {duty > 0 && total > 0 && (giveTide === 0 || sum > 0) && <p>{t.dutyIn(duty)}</p>}
        <p>{total > 0 && (!needTide || sum > 0) ? t.hold(total, view.laws.days) : t.wait(view.laws.days)}</p>
        {total > view.free && <p className="text-red-300">{ta.errors.insufficient} {ta.free(view.free)}</p>}
      </div>
      <button type="submit" disabled={!ready || busy} className={`${btnMain} h-11 w-full`}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 rtl:-scale-x-100" />}{t.send}</button>
      <button type="button" onClick={onBack} className={`${btnSoft} w-full`}>{ta.close}</button>
    </form>
  );
}
